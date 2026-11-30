
export default function CompetitionInfo() {
  return (
    <div className="competition-container">

      {/* HEADER */}
      <div className="header-card">
        <h1>गुलशन-ए-रज़ा सोसायटी, डूंगरपुर</h1>
        <h2>Quiz & Islamic Competition 2026</h2>
        <p className="highlight">
          🎉 बच्चों और युवाओं में दीन, इल्म, तालीम और जागरूकता को बढ़ावा देने की एक भव्य पहल
        </p>
      </div>

      {/* AGE GROUP */}
      <section className="card">
        <h2>📚 आयु वर्ग (Age Group)</h2>
        <div className="grid">
          <span>Group A : 🟢 08 – 14 वर्ष (14 वर्ष पूरे होने तक)</span>
          <span>Group B : 🟠 14 वर्ष से अधिक (14 वर्ष 1 दिन से आगे)</span>
        </div>
      </section>

      {/* FEES */}
      <section className="card">
        <h2>💰 रजिस्ट्रेशन फीस</h2>
        <div className="grid">
          <span>Group A (08 – 14 वर्ष): <b>₹350</b></span>
          <span>Group B (14 वर्ष से अधिक): <b>₹500</b></span>
        </div>
      </section>

      {/* EXAM PATTERN */}
      <section className="card">
        <h2>📝 इम्तिहान पैटर्न</h2>
        <ul>
          <li>100 Objective प्रश्न (हर प्रश्न 1 अंक)</li>
          <li>Question Paper केवल हिंदी भाषा में</li>
          <li>4 Options होंगे – A, B, C, D</li>
          <li>15–20 दिन पहले Syllabus/Book दी जाएगी</li>
          <li>Paper उसी Book/Syllabus से आएगा</li>
          <li>Transparency हेतु YouTube Live की कोशिश</li>
          <li>Exam केवल Dungarpur District Level</li>
        </ul>
      </section>

      {/* PRIZES */}
      <section className="card prize">
        <h2>🏆 पुरस्कार</h2>

        <h4>🔹 Group A (08 – 14 वर्ष)</h4>
        <ul>
          <li>🥇 Umrah – 3 Members (बच्चे के साथ वाल्देन)</li>
          <li>🥈 Laptop</li>
          <li>🥉 Tablet</li>
          <li>🏅 Cycle</li>
          <li>💰 ₹3,100</li>
          <li>💰 6th–10th: ₹1,100</li>
        </ul>

        <h4>🔹 Group B (14 वर्ष से अधिक)</h4>
        <ul>
          <li>🥇 Umrah – 2 Members (1 के साथ 1 Free)</li>
        </ul>
      </section>

      
{/* DATES */}
<section className="card date-card">
  <h2>📅 प्रतियोगिता एवं परीक्षा की तिथि</h2>

  <p>🗓 प्रतियोगिता अवधि: 28 दिसंबर 2025 से 20 दिसंबर 2026 तक</p>

  <div className="admit-date">
    🎫 <b>Admit Card जारी होने की तिथि:</b>
    <br />
    <span>25 दिसंबर 2026</span>
    <br /><br />

    📝 <b>परीक्षा की तिथि:</b>
    <br />
    <span>10 जनवरी 2027 (रविवार)</span>
  </div>
</section>


      {/* RULES */}
      <section className="card">
        <h2>📌 महत्वपूर्ण नियम</h2>
        <ul>
          <li>Registration Fee Refund नहीं होगी</li>
          <li>Group A और Group B के अनुसार अलग-अलग Exam होगा</li>
          <li>बराबर अंक आने पर 20 Marks का Extra Test (20 मिनट)</li>
          <li>Extra Test से Final 1st Position तय होगी</li>
        </ul>
      </section>

      {/* TEAM */}
      <section className="card">
        <h2>🤝 आयोजन एवं प्रबंधन</h2>
        <ul>
          <li>गुलशन-ए-रज़ा सोसायटी (Dungarpur)</li>
          <li>उलेमा-ए-किराम की देखरेख</li>
          <li>समर्पित Team Members</li>
        </ul>
      </section>

      {/* SPONSOR */}
      <section className="card sponsor">
        <h3>❤️ विशेष धन्यवाद – Sponsors & Supporters</h3>
        <div className="grid">
          <span>समाजसेवी</span>
          <span>तालीमी घराने</span>
          <span>नगर के जिम्मेदार लोग</span>
          <span>Gulshan-e-Raza Team</span>
        </div>
      </section>

      <div className="note">
        💡 Registration Online / Offline दोनों Available
      </div>

    </div>
  );
}
