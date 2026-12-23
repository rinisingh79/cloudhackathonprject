 "use client";

import { useEffect, useMemo, useState } from "react";

const templates = ["College ERP", "Food delivery", "E-commerce", "Custom"];
const defaultTraffic = [10,8,6,5,5,8,20,45,75,90,100,110,105,95,85,80,95,110,100,70,45,30,20,12];
const money = n => "₹" + Number(n || 0).toLocaleString("en-IN", {maximumFractionDigits:2});

export default function Home() {
  const [form, setForm] = useState({
    name: "My CloudWise Scenario", users: 300, template: "College ERP",
    storageGB: 100, dataOutGB: 250, needsOSControl: false, dataMustStayOnCampus: false,
    traffic: defaultTraffic
  });
  const [result, setResult] = useState(null);
  const [scenarios, setScenarios] = useState([]);
  const [selected, setSelected] = useState([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (key, value) => setForm(prev => ({...prev, [key]:value}));
  const loadScenarios = async () => {
    try {
      const r = await fetch("/api/scenarios");
      const data = await r.json();
      if (r.ok) setScenarios(data.scenarios || []);
    } catch {}
  };
  useEffect(() => { loadScenarios(); }, []);

  const estimate = async () => {
    setBusy(true); setMessage("");
    try {
      const r = await fetch("/api/estimate", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify(form)
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Estimate failed");
      setResult(data);
      setMessage("Estimate calculated successfully.");
    } catch(e) { setMessage(e.message); }
    finally { setBusy(false); }
  };

  const saveScenario = async () => {
    if (!result) { setMessage("Calculate an estimate before saving."); return; }
    setBusy(true);
    try {
      const r = await fetch("/api/scenarios", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({name:form.name, workload:form, result})
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Could not save scenario");
      setMessage("Scenario saved. Share URL: " + window.location.origin + "/scenario/" + data.scenario.id);
      await loadScenarios();
    } catch(e) { setMessage(e.message); }
    finally { setBusy(false); }
  };

  const compare = scenarios.filter(s => selected.includes(s.id));
  const traffic = form.traffic || defaultTraffic;

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brandIcon">☁</span><div><b>CloudWise</b><small>Cloud service & cost advisor</small></div></div>
        <nav><a href="#calculator">Calculator</a><a href="#scaling">Elasticity</a><a href="#saved">Scenarios</a><a href="#rules">How we decide</a></nav>
        <span className="status"><i/> Simulation mode</span>
      </header>

      <section className="hero">
        <div><span className="eyebrow">ABES CLOUD HACKATHON 2026 · PROBLEM 2</span>
          <h1>Make smarter<br/><em>cloud decisions.</em></h1>
          <p>Estimate monthly cloud costs, choose the right service model and simulate elastic scaling for your workload.</p>
          <a className="primaryLink" href="#calculator">Start estimating ↓</a>
        </div>
        <div className="heroCard"><div className="cloudGraphic">☁</div><span className="miniLabel">CLOUDWISE INSIGHT</span><h3>Right-sized cloud infrastructure</h3><p>Compare five hosting options with transparent, fictional ABES Cloud rates.</p><div className="heroStats"><div><b>5</b><small>Cost options</small></div><div><b>24h</b><small>Traffic model</small></div><div><b>₹0</b><small>Real charges</small></div></div></div>
      </section>

      <section id="calculator" className="section">
        <div className="sectionHead"><div><span className="eyebrow">01 · WORKLOAD INPUT</span><h2>Describe your workload</h2><p>Enter the workload details to generate a cloud recommendation.</p></div><span className="step">STEP 1 OF 3</span></div>
        <div className="panel formPanel">
          <div className="formGrid">
            <label>Scenario name<input value={form.name} onChange={e=>update("name",e.target.value)} placeholder="e.g. College ERP"/></label>
            <label>Number of users<input type="number" min="1" value={form.users} onChange={e=>update("users",e.target.value)}/></label>
            <label>Traffic template<select value={form.template} onChange={e=>update("template",e.target.value)}>{templates.map(t=><option key={t}>{t}</option>)}</select></label>
            <label>Storage required (GB)<input type="number" min="0" value={form.storageGB} onChange={e=>update("storageGB",e.target.value)}/></label>
            <label>Monthly data transfer out (GB)<input type="number" min="0" value={form.dataOutGB} onChange={e=>update("dataOutGB",e.target.value)}/></label>
          </div>
          <div className="checks">
            <label className="check"><input type="checkbox" checked={form.needsOSControl} onChange={e=>update("needsOSControl",e.target.checked)}/><span><b>OS-level control required</b><small>Need to configure the operating system or server.</small></span></label>
            <label className="check"><input type="checkbox" checked={form.dataMustStayOnCampus} onChange={e=>update("dataMustStayOnCampus",e.target.checked)}/><span><b>Data must stay on campus</b><small>Some data must remain within campus infrastructure.</small></span></label>
          </div>
          {form.template==="Custom" && <div className="trafficEditor"><b>24-hour traffic curve (requests/second)</b><div className="trafficGrid">{traffic.map((v,i)=><label key={i}>{i}:00<input type="number" min="0" value={v} onChange={e=>update("traffic",traffic.map((x,j)=>j===i?Number(e.target.value):x))}/></label>)}</div></div>}
          <div className="actionRow"><button className="primary" onClick={estimate} disabled={busy}>{busy?"Calculating...":"Calculate cloud estimate →"}</button><span className="muted">All calculations use the ABES fictional rate card.</span></div>
        </div>
      </section>

      {result && <>
        <section className="section">
          <div className="sectionHead"><div><span className="eyebrow">02 · RECOMMENDATION</span><h2>Your cloud strategy</h2><p>Recommendations are rule-based and explainable.</p></div></div>
          <div className="recommendGrid">
            <div className="recommendCard"><span className="eyebrow">SERVICE MODEL</span><strong>{result.recommendation.serviceModel}</strong><p>{result.recommendation.serviceReason}</p></div>
            <div className="recommendCard"><span className="eyebrow">DEPLOYMENT MODEL</span><strong>{result.recommendation.deploymentModel}</strong><p>{result.recommendation.deploymentReason}</p></div>
          </div>
          <div className="panel">
            <div className="panelTitle"><div><h3>Monthly cost comparison</h3><p>30-day month · compute, storage and data transfer shown separately</p></div><span className="tag">ABES RATE CARD</span></div>
            <div className="tableWrap"><table><thead><tr><th>Hosting option</th><th>Compute</th><th>Storage</th><th>Transfer</th><th>Total / month</th></tr></thead><tbody>{result.costs.map(c=><tr key={c.option}><td><b>{c.option}</b><small className="tableNote">{c.note}</small></td><td>{money(c.compute)}</td><td>{money(c.storage)}</td><td>{money(c.transfer)}</td><td className="total">{money(c.total)}</td></tr>)}</tbody></table></div>
          </div>
        </section>

        <section id="scaling" className="section">
          <div className="sectionHead"><div><span className="eyebrow">03 · ELASTICITY SIMULATOR</span><h2>Scale with demand</h2><p>Instance demand compared with fixed provisioning at peak capacity.</p></div></div>
          <div className="metricGrid">
            <div className="metric"><small>Peak instances required</small><b>{result.simulation.peakInstances}</b></div>
            <div className="metric"><small>Over-provisioning waste</small><b>{result.simulation.overProvisioningWastePercent}%</b></div>
            <div className="metric"><small>Daily saving vs fixed</small><b>{money(result.simulation.moneySavedPerDay)}</b></div>
            <div className="metric"><small>SLA breach hours</small><b className={result.simulation.breachCount?"dangerText":""}>{result.simulation.breachCount}</b></div>
          </div>
          <div className="panel"><div className="panelTitle"><div><h3>24-hour instance simulation</h3><p>Bars show instances active during each hour. Red indicates an SLA breach.</p></div></div>
            <div className="chart">{result.simulation.rows.map(row=><div className="barCol" key={row.hour} title={`${row.hour}: demand ${row.requests}, active ${row.activeInstances}, required ${row.neededInstances}`}><div className="barTrack"><div className={"bar "+(row.slaBreach?"breach":"")} style={{height:`${Math.max(5,row.activeInstances/result.simulation.peakInstances*100)}%`}}/></div><small>{row.hour.slice(0,2)}</small></div>)}</div>
            <div className="legend"><span><i className="legendBlue"/>Active instances</span><span><i className="legendRed"/>SLA breach</span><span>Fixed peak provisioning: {result.simulation.peakInstances} instances</span></div>
            <p className="notice">Scale-up delay is one hour: new capacity requested in an hour becomes available in the next hour. Breach hours: {result.simulation.breachHours.length?result.simulation.breachHours.join(", "):"None"}.</p>
          </div>
        </section>
        <section className="section savePanel">
          <div><span className="eyebrow">SAVE YOUR WORK</span><h2>Keep this scenario</h2><p>Save the estimate to the connected cloud database for sharing and comparison.</p></div>
          <button className="primary" onClick={saveScenario} disabled={busy}>Save scenario ↗</button>
        </section>
      </>}

      <section id="saved" className="section">
        <div className="sectionHead"><div><span className="eyebrow">04 · CLOUD DATABASE</span><h2>Saved scenarios</h2><p>Choose two saved scenarios for side-by-side comparison.</p></div><button className="secondary" onClick={loadScenarios}>↻ Refresh</button></div>
        <div className="panel">
          {scenarios.length===0?<p className="muted">No scenarios saved yet. Calculate an estimate and save it above.</p>:<div className="savedList">{scenarios.map(s=><label className="savedItem" key={s.id}><input type="checkbox" checked={selected.includes(s.id)} disabled={!selected.includes(s.id)&&selected.length>=2} onChange={e=>setSelected(e.target.checked?[...selected,s.id]:selected.filter(x=>x!==s.id))}/><span><b>{s.name}</b><small>{new Date(s.created_at).toLocaleString()} · {s.id}</small></span><a href={`/scenario/${s.id}`} target="_blank">Open ↗</a></label>)}</div>}
          {compare.length===2 && <div className="compareBox"><h3>Scenario comparison</h3><div className="compareGrid">{compare.map(s=><div key={s.id}><b>{s.name}</b><p>Service: {s.result.recommendation.serviceModel}</p><p>Deployment: {s.result.recommendation.deploymentModel}</p><p>Lowest cost: {s.result.costs.reduce((a,b)=>a.total<b.total?a:b).option}</p><strong>{money(Math.min(...s.result.costs.map(c=>c.total)))}</strong></div>)}</div></div>}
          {selected.length>0&&selected.length!==2&&<p className="muted">Select {2-selected.length} more scenario(s) to compare.</p>}
        </div>
      </section>

      <section id="rules" className="section">
        <div className="sectionHead"><div><span className="eyebrow">05 · TRANSPARENCY</span><h2>How we decide</h2><p>Every recommendation and calculation follows visible rules.</p></div></div>
        <div className="rulesGrid">
          <article className="rule"><b>Service model</b><p>OS-level control → IaaS. Otherwise, 500 or more users → SaaS suggestion. Otherwise → PaaS.</p></article>
          <article className="rule"><b>Deployment model</b><p>Campus data + OS control → Hybrid. Campus data only → Private. Peak above 250 req/s → Community. Otherwise → Public.</p></article>
          <article className="rule"><b>Instance formula</b><p>Instances = ceiling(requests per second ÷ (instance capacity × 70% utilisation)), with a minimum of one.</p></article>
          <article className="rule"><b>Cost model</b><p>On-demand and reserved IaaS use the selected VM size for 720 hours. Reserved compute receives a 40% discount. PaaS uses ₹6 per instance-hour.</p></article>
        </div>
      </section>

      <footer><div className="brand"><span className="brandIcon">☁</span><b>CloudWise</b></div><p>Cloud Hackathon 2026 · Problem 2 · Educational cost simulation only. No real cloud charges.</p></footer>
      {message && <div className="toast" role="status">{message}<button onClick={()=>setMessage("")}>×</button></div>}
    </main>
  );
}
