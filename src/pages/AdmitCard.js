import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";

// PHOTO VALIDATION HELPER
const hasValidPhoto = (photo) => {
  return (
    photo &&
    typeof photo === "string" &&
    photo.trim() !== "" &&
    photo !== "NA" &&
    photo !== "Not Uploaded"
  );
};

// GOOGLE DRIVE LINK KO RELIABLE IMAGE URL ME CONVERT KARNE KA HELPER
const getDriveImageUrl = (url) => {
  if (!hasValidPhoto(url)) return "";

  const cleanUrl = url.trim();
  // ?id=... ya /d/... dono Drive link formats se file ID extract karega
  const match =
    cleanUrl.match(/[?&]id=([^&]+)/) ||
    cleanUrl.match(/\/d\/([^/]+)/);

  if (match && match[1]) {
    return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w600`;
  }

  return cleanUrl;
};

export default function AdmitCard() {
  const [formNo, setFormNo] = useState("");
  const [aadhaar, setAadhaar] = useState("");
  const [data, setData] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const scriptURL =
    "https://script.google.com/macros/s/AKfycbwOsXsAveNj588Mh9poVZJNwAYAIehvkeyt0WEo_Kx3CuiL8YhzKaJJOO8xs0Lb2fo/exec";

  // Admit Card Open Date: 01 January 2027 (India Time)
  // Local date comparison (India/browser local time)
  const ADMIT_OPEN_DATE = new Date(2027, 0, 1, 0, 0, 0);

  // Exam Date
  const EXAM_DATE = "10 जनवरी 2027 (रविवार)";

  // QR Value (No Aadhaar)
  const getQRValue = (data) =>
    `https://gulshanerazasociety.aetmyweb.com/verify?formNo=${encodeURIComponent(data.formNo)}`;

  const getAdmit = async () => {
    if (!formNo.trim() || aadhaar.length !== 12) {
      setMessage("❌ Form No और 12 अंकों का Aadhaar जरूरी है");
      return;
    }

    // Admit Card Date Lock
    const today = new Date();

    if (today < ADMIT_OPEN_DATE) {
      setMessage("⏳ Admit Card 01 जनवरी 2027 को जारी होगा");
      return;
    }

    setLoading(true);
    setMessage("");
    setData(null);

    try {
      const res = await fetch(
        `${scriptURL}?action=getAdmit&formNo=${encodeURIComponent(formNo.trim())}&aadhaar=${encodeURIComponent(aadhaar)}`
      );

      const result = await res.json();

      if (!result.success) {
        setMessage(result.message || "❌ रिकॉर्ड नहीं मिला");
        return;
      }

      // Backend verifies FormNo, Aadhaar and Payment
      setData(result);
    } catch (err) {
      console.error(err);
      setMessage("❌ Network / Server Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admit-box">
      <h1>Admit Card Download</h1>

      <p>
        Form Number और Aadhaar डालकर Admit Card प्राप्त करें
      </p>

      <p>
        🎫 Admit Card जारी होने की तिथि: <b>01 जनवरी 2027</b>
      </p>

      <p>
        📝 परीक्षा की तिथि: <b>{EXAM_DATE}</b>
      </p>

      <input
        placeholder="Enter Form Number (ex: GRF-0011)"
        value={formNo}
        onChange={(e) => setFormNo(e.target.value)}
      />

      <input
        placeholder="Enter Aadhaar Number"
        value={aadhaar}
        maxLength={12}
        inputMode="numeric"
        onChange={(e) =>
          setAadhaar(e.target.value.replace(/\D/g, ""))
        }
      />

      <button onClick={getAdmit} disabled={loading}>
        {loading ? "Loading..." : "Get Admit Card"}
      </button>

      {message && <p className="error">{message}</p>}

      {loading && (
        <div className="loader">
          ⏳ Admit Card लोड हो रहा है...
        </div>
      )}

      {data && (
        <div className="admit-wrapper" id="printArea">
          {/* HEADER */}
          <div className="admit-header">
            <img
              src="/logo.webp"
              className="logos"
              alt="Logo"
            />

            <div className="title">
              <h1>गुलशन-ए-रज़ा सोसाइटी, डूंगरपुर</h1>
              <h3>Quiz & Islamic Competition 2026</h3>
              <p className="sub">ADMIT CARD</p>
            </div>

            <div className="qr-box">
              <QRCodeSVG
                value={getQRValue(data)}
                size={90}
              />
              <p className="qr-text">Scan for Verification</p>
            </div>
          </div>

          {/* INFO BAR */}
          <div className="info-bar">
            <div><b>Form No:</b> {data.formNo}</div>
            <div><b>Roll No:</b> {data.rollno}</div>
            <div><b>Group:</b> {data.ageGroup}</div>
          </div>

          {/* EXAM DATE */}
          <div className="info-bar">
            <div>
              <b>Exam Date:</b> {EXAM_DATE}
            </div>
          </div>

          {/* BODY */}
          <div className="admit-body">
            <div className="left">
              <p><b>Name:</b> {data.name}</p>
              <p><b>Father’s Name:</b> {data.father}</p>
              <p><b>Address:</b> {data.address}</p>
              <p><b>Age:</b> {data.age}</p>
              <p><b>Competition:</b> {data.competition}</p>
              <p><b>Exam Center:</b> {data.examcent}</p>
              <p className="paid">Status: PAID ✔</p>
            </div>

            <div className="right">
              {hasValidPhoto(data.photo) && (
                <img
                  key={data.photo}
                  src={getDriveImageUrl(data.photo)}
                  className="photo"
                  alt={data.name}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";

                    const placeholder =
                      e.currentTarget.parentElement.querySelector(
                        ".photo-placeholder"
                      );

                    if (placeholder) {
                      placeholder.style.display = "flex";
                    }
                  }}
                />
              )}

              {/* PHOTO PLACEHOLDER */}
              <div
                className="photo-placeholder"
                style={{
                  display: hasValidPhoto(data.photo)
                    ? "none"
                    : "flex"
                }}
              >
                AFFIXED
                <br />
                YOUR
                <br />
                PHOTO
              </div>

              <div className="sign-box">
                <p>Controller of Examination</p>
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <div className="admit-footer">
            <p>📌 Admit Card परीक्षा केंद्र पर लाना अनिवार्य है</p>
            <p>📅 परीक्षा दिनांक: {EXAM_DATE}</p>
          </div>

          <button
            onClick={() => window.print()}
            className="print-btn"
          >
            Print / Download PDF
          </button>
        </div>
      )}
    </div>
  );
}