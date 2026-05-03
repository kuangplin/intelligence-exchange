const referenceScreens = [
  { id: "sign-in", label: "Sign In", size: "501 x 311", src: "/reference-grid/sign-in-grid.png" },
  { id: "home", label: "Home", size: "505 x 311", src: "/reference-grid/home-grid.png" },
  { id: "assistant", label: "AI Assistant", size: "502 x 311", src: "/reference-grid/assistant-grid.png" },
  { id: "executive", label: "Executive", size: "501 x 311", src: "/reference-grid/executive-grid.png" },
  { id: "supplier", label: "Supplier", size: "505 x 311", src: "/reference-grid/supplier-grid.png" },
  { id: "promotion", label: "Promotion", size: "502 x 311", src: "/reference-grid/promotion-grid.png" },
  { id: "assortment", label: "Assortment", size: "501 x 311", src: "/reference-grid/assortment-grid.png" },
  { id: "customer", label: "Customer", size: "505 x 311", src: "/reference-grid/customer-grid.png" },
  { id: "reports", label: "Reports", size: "502 x 311", src: "/reference-grid/reports-grid.png" }
];

export default function ReferencePage() {
  return (
    <main className="reference-page">
      <section className="reference-hero">
        <div>
          <p>Reference Grid</p>
          <h1>Macy&apos;s Intelligence Exchange UI Target</h1>
        </div>
        <span>4px minor grid / 16px major grid / 4x source scale</span>
      </section>

      <section className="reference-board">
        {referenceScreens.map((screen, index) => (
          <article key={screen.id} className="reference-card">
            <header>
              <strong>
                {index + 1}. {screen.label}
              </strong>
              <span>{screen.size} base px</span>
            </header>
            <img src={screen.src} alt={`${screen.label} gridded reference`} />
          </article>
        ))}
      </section>
    </main>
  );
}
