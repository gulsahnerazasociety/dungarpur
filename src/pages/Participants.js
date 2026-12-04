import { useEffect, useState, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";

import AdBanner from "../components/AdBanner.jsx";
import "../utils/hindiFont";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const GROUP_A = "Group A (8-14 Years)";
const GROUP_B = "Group B (14 Years Above)";
const CACHE_DURATION = 1 * 60 * 60 * 1000; // 1 घंटा

// Group text normalize helper
const normalizeGroup = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\u2010-\u2015\u2212-]/g, "-")
    .replace(/\s+/g, " ");

// Gender normalize helper
const normalizeGender = (value) => {
  const g = String(value || "").trim().toLowerCase();
  if (g === "male" || g === "m") return "Male";
  if (g === "female" || g === "f") return "Female";
  return "";
};

// Status normalize helper
const normalizeStatus = (value) => {
  const s = String(value || "").trim().toLowerCase();
  if (s === "paid") return "Paid";
  if (s === "pending") return "Pending";
  return "";
};

// Registration Date format helper (dd/mm/yyyy safe)
const formatRegDate = (val) => {
  if (!val) return "-";
  const str = String(val).trim();
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) return str;
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    const dd = String(parsed.getDate()).padStart(2, "0");
    const mm = String(parsed.getMonth() + 1).padStart(2, "0");
    const yyyy = parsed.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }
  return str;
};

// Photo uploaded check helper (all possible field names & values covered)
const isPhotoUploaded = (row) => {
  const rawPhoto = String(
    row.photo || row.Photo || row.photoUrl || row.photoURL || ""
  ).trim();

  const rawDocs = String(
    row.DocsUploaded || row.docsUploaded || row.docsuploaded || ""
  )
    .trim()
    .toUpperCase();

  const hasPhotoUrl =
    rawPhoto !== "" &&
    rawPhoto.toUpperCase() !== "NA" &&
    rawPhoto.toLowerCase() !== "not uploaded";

  return hasPhotoUrl || rawDocs === "YES" || rawDocs === "TRUE";
};

// Phone mask helper
const maskPhone = (phone) => {
  if (!phone) return "";
  const str = String(phone).trim();
  return str.length >= 4 ? "XXXXXX" + str.slice(-4) : str;
};

export default function Participants() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterGroup, setFilterGroup] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterGender, setFilterGender] = useState("");

  const sheetURL =
    "https://script.google.com/macros/s/AKfycbx0mFFBAk7rT8v6zM1zZPvz2VXAlBOiuU9Ys6ffLWadjwThapaaV4Qw7OOevUb9WHCg/exec?action=getAll";

  // URL badalne par cache key apne aap badal jayegi
  const cacheKey = useMemo(() => {
    const idMatch = sheetURL.match(/\/s\/([^/]+)/);
    const deployId = idMatch ? idMatch[1].slice(-12) : "default";
    return `participantsData_v5_${deployId}`;
  }, [sheetURL]);

  // ================= FETCH DATA WITH SAFE CACHE =================
  const loadParticipants = useCallback(
    (forceRefresh = false) => {
      setLoading(true);
      let cachedRows = null;

      if (!forceRefresh) {
        try {
          const cachedData = localStorage.getItem(cacheKey);
          if (cachedData) {
            const parsed = JSON.parse(cachedData);
            if (parsed && Array.isArray(parsed.data)) {
              cachedRows = parsed.data;
              if (Date.now() - parsed.timestamp < CACHE_DURATION) {
                setData(parsed.data);
                setLoading(false);
                return;
              }
            }
          }
        } catch {
          localStorage.removeItem(cacheKey);
        }
      }

      fetch(sheetURL)
        .then((res) => res.json())
        .then((result) => {
          if (result.success && Array.isArray(result.data)) {
            try {
              localStorage.setItem(
                cacheKey,
                JSON.stringify({
                  data: result.data,
                  timestamp: Date.now()
                })
              );
            } catch {
              // Storage full ho to ignore
            }
            setData(result.data);
          }
          setLoading(false);
        })
        .catch(() => {
          if (cachedRows) {
            setData(cachedRows);
          }
          setLoading(false);
        });
    },
    [sheetURL, cacheKey]
  );

  useEffect(() => {
    loadParticipants(false);
  }, [loadParticipants]);

  // ================= FILTER (useMemo) =================
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return data.filter((item) => {
      const textMatch =
        !q ||
        String(item.name || "").toLowerCase().includes(q) ||
        String(item.formNo || "").toLowerCase().includes(q) ||
        String(item.phone || "").includes(q) ||
        String(item.aadhaar || "").toLowerCase().includes(q) ||
        formatRegDate(item.regDate).includes(q);

      const groupMatch =
        filterGroup === "" ||
        normalizeGroup(item.ageGroup) === normalizeGroup(filterGroup);

      const statusMatch =
        filterStatus === "" || normalizeStatus(item.status) === filterStatus;

      const genderMatch =
        filterGender === "" || normalizeGender(item.gender) === filterGender;

      return textMatch && groupMatch && statusMatch && genderMatch;
    });
  }, [data, search, filterGroup, filterStatus, filterGender]);

  // ================= COUNTING RECORDS =================
  const dynamicCounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const counts = {
      total: 0,
      gender: {},
      group: {},
      status: {}
    };

    data.forEach((item) => {
      const textMatch =
        !q ||
        String(item.name || "").toLowerCase().includes(q) ||
        String(item.formNo || "").toLowerCase().includes(q) ||
        String(item.phone || "").includes(q) ||
        String(item.aadhaar || "").toLowerCase().includes(q) ||
        formatRegDate(item.regDate).includes(q);

      if (!textMatch) return;

      counts.total += 1;

      const gKey = normalizeGender(item.gender);
      if (gKey) {
        counts.gender[gKey] = (counts.gender[gKey] || 0) + 1;
      }

      const groupKey = normalizeGroup(item.ageGroup);
      if (groupKey) {
        counts.group[groupKey] = (counts.group[groupKey] || 0) + 1;
      }

      const sKey = normalizeStatus(item.status);
      if (sKey) {
        counts.status[sKey] = (counts.status[sKey] || 0) + 1;
      }
    });

    return counts;
  }, [data, search]);

  // ================= EXPORT EXCEL (UTF-8 SAFE) =================
  const exportExcel = () => {
    const tableEl = document.getElementById("participantsTable");
    if (!tableEl) return;

    const html = `<html><head><meta charset="UTF-8" /></head><body>${tableEl.outerHTML}</body></html>`;
    const blob = new Blob(["\uFEFF" + html], {
      type: "application/vnd.ms-excel;charset=utf-8;"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "participants.xls";
    a.click();
    URL.revokeObjectURL(url);
  };

  // ================= EXPORT PDF (HINDI + ENGLISH MIX SAFE) =================
  const exportPDF = () => {
    const pdf = new jsPDF("l", "mm", "a4");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.text("Registered Participants - Gulshan-e-Raza Society", 14, 12);

    const tableColumn = [
      "Form No",
      "Reg. Date",
      "Name",
      "Father",
      "Gender",
      "Age",
      "Address",
      "Phone",
      "Group",
      "Status"
    ];

    const tableRows = filtered.map((row) => [
      String(row.formNo || "-"),
      formatRegDate(row.regDate),
      String(row.name || "-"),
      String(row.father || "-"),
      String(normalizeGender(row.gender) || row.gender || "-"),
      String(row.age || "-"),
      String(row.address || "-"),
      maskPhone(row.phone) || "-",
      String(row.ageGroup || "-").replace(/\u2013|\u2014/g, "-"),
      String(normalizeStatus(row.status) || row.status || "-")
    ]);

    autoTable(pdf, {
      head: [tableColumn],
      body: tableRows,
      startY: 18,
      margin: { left: 8, right: 8 },
      styles: {
        font: "helvetica",
        fontSize: 7.5,
        cellPadding: 2,
        overflow: "linebreak"
      },
      headStyles: {
        font: "helvetica",
        fontStyle: "bold",
        fillColor: [33, 150, 243],
        fontSize: 8
      },
      didParseCell: function (hookData) {
        const text = String(hookData.cell.raw || "");
        // यदि सेल में देवनागरी (हिंदी) अक्षर हैं तो ही हिंदी फ़ॉन्ट लगाएं
        if (/[\u0900-\u097F]/.test(text)) {
          hookData.cell.styles.font = "NotoSansDevanagari-Regular";
          hookData.cell.styles.fontStyle = "normal";
        }
      },
      columnStyles: {
        0: { cellWidth: 20 }, // Form No
        1: { cellWidth: 22 }, // Reg. Date
        2: { cellWidth: 32 }, // Name
        3: { cellWidth: 32 }, // Father
        4: { cellWidth: 16 }, // Gender
        5: { cellWidth: 30 }, // Age
        6: { cellWidth: 42 }, // Address
        7: { cellWidth: 24 }, // Phone
        8: { cellWidth: 35 }, // Group
        9: { cellWidth: 18 }  // Status
      }
    });

    pdf.save("participants.pdf");
  };

  return (
    <div className="participant-box">
      <h1>Registered Participants</h1>
      <p>गुलशन-ए-रज़ा सोसाइटी – Quiz / Islamic Competition</p>

      <p style={{ color: "red" }}>
        नोट :- यदि किसी का पेमेन्‍ट स्‍टेटस गलत है तो रसीद WhatsApp करें:
        <b> 94147 23722</b>
      </p>

      <AdBanner />

      <p
        style={{
          color: "white",
          background: "#2196F3",
          padding: "12px",
          borderRadius: "5px",
          marginBottom: "15px"
        }}
      >
        ℹ️ <b>महत्वपूर्ण:</b> यदि आपने अभी रजिस्ट्रेशन किया है, तो आपका डेटा इस
        सूची में <b>1 घंटे बाद</b> दिखाई देगा। कृपया कुछ समय प्रतीक्षा करें।
      </p>

      <p
        style={{
          color: "white",
          background: "#4ca51d",
          padding: "12px",
          borderRadius: "5px",
          marginBottom: "15px"
        }}
      >
        ℹ️ <b>नोट:</b> यदि आपने अपना फोटो एवं डोक्‍युमेट अपलोड नही किया है तो
        "Not Uploaded ❌" बटन पर क्लिक करके, कर सकते है। फोटो एवं डोक्‍युमेंट
        अपलोड करने के आप अपना फोर्म नम्‍बर एवं आधार नंबर का उपयाेग करेंगे,
        जिसके आधार नंबर इस लिस्‍ट में अपडेट नही है वे सब व्‍हॉटस नंबर पर संपंर्क
        कर अपना आधार नंबर या कोई और डिटेल बदलवा सकते है।
      </p>

      {loading ? (
        <h3>Loading...</h3>
      ) : (
        <>
          {/* SEARCH */}
          <input
            className="search"
            value={search}
            placeholder="Search by Name / Form No / Date / Phone / Aadhaar"
            onChange={(e) => setSearch(e.target.value)}
          />

          {/* AGE GROUP FILTER */}
          <select
            className="search"
            value={filterGroup}
            onChange={(e) => setFilterGroup(e.target.value)}
          >
            <option value="">All Groups ({dynamicCounts.total})</option>
            <option value={GROUP_A}>
              Group A (8–14 Years) ({dynamicCounts.group[normalizeGroup(GROUP_A)] || 0})
            </option>
            <option value={GROUP_B}>
              Group B (14 Years Above) ({dynamicCounts.group[normalizeGroup(GROUP_B)] || 0})
            </option>
          </select>

          {/* GENDER FILTER */}
          <select
            className="search"
            value={filterGender}
            onChange={(e) => setFilterGender(e.target.value)}
          >
            <option value="">All Gender ({dynamicCounts.total})</option>
            <option value="Male">
              Male ({dynamicCounts.gender["Male"] || 0})
            </option>
            <option value="Female">
              Female ({dynamicCounts.gender["Female"] || 0})
            </option>
          </select>

          {/* STATUS FILTER */}
          <select
            className="search"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Status ({dynamicCounts.total})</option>
            <option value="Paid">
              Paid ({dynamicCounts.status["Paid"] || 0})
            </option>
            <option value="Pending">
              Pending ({dynamicCounts.status["Pending"] || 0})
            </option>
          </select>

          <p>
            <b>Total Records:</b> {filtered.length}
          </p>

          {/* EXPORT & REFRESH */}
          <div style={{ marginTop: 10 }}>
            <button onClick={exportExcel}>⬇️ Export Excel</button>
            <button onClick={exportPDF} style={{ marginLeft: 10 }}>
              ⬇️ Export PDF
            </button>
            <button
              onClick={() => loadParticipants(true)}
              style={{ marginLeft: 10 }}
            >
              🔄 Refresh List
            </button>
          </div>

          {/* TABLE */}
          <div className="table-area">
            <table id="participantsTable">
              <thead>
                <tr>
                  <th>Form No</th>
                  <th>Reg. Date</th>
                  <th>Name</th>
                  <th>Father</th>
                  <th>Gender</th>
                  <th>Age</th>
                  <th>Address</th>
                  <th>Aadhaar</th>
                  <th>Phone</th>
                  <th>Group</th>
                  <th>Competition</th>
                  <th>Fees</th>
                  <th>Status</th>
                  <th>Photo</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((row, i) => {
                  const photoUploaded = isPhotoUploaded(row);
                  const cleanStatus = normalizeStatus(row.status) || row.status;

                  return (
                    <tr key={row.formNo || i}>
                      <td>{row.formNo}</td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {formatRegDate(row.regDate)}
                      </td>
                      <td>{row.name}</td>
                      <td>{row.father}</td>
                      <td>{normalizeGender(row.gender) || row.gender}</td>
                      <td>{row.age}</td>
                      <td>{row.address}</td>
                      <td style={{ width: "150px" }}>{row.aadhaar}</td>
                      <td>{maskPhone(row.phone)}</td>
                      <td>{row.ageGroup}</td>
                      <td>{row.competition}</td>
                      <td>₹{row.fees}</td>

                      <td
                        style={{
                          color: "white",
                          fontWeight: "bold",
                          background: cleanStatus === "Paid" ? "green" : "red",
                          borderRadius: 5,
                          textAlign: "center"
                        }}
                      >
                        {cleanStatus}
                      </td>

                      <td style={{ fontWeight: "bold", textAlign: "center" }}>
                        {photoUploaded ? (
                          <span style={{ color: "green" }}>
                            Photo Uploaded ✅
                          </span>
                        ) : (
                          <Link to="/upload-documents" style={{ color: "red" }}>
                            Not Uploaded ❌
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}