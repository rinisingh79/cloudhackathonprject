 "use client";
import {useEffect,useState} from "react";

const money=n=>"₹"+Number(n||0).toLocaleString("en-IN",{maximumFractionDigits:2});
export default function ScenarioPage({params}) {
  const [scenario,setScenario]=useState(null),[error,setError]=useState("");
  useEffect(()=>{(async()=>{try{const {id}=await params;const r=await fetch(`/api/scenarios/${id}`);const d=await r.json();if(!r.ok)throw new Error(d.error);setScenario(d.scenario)}catch(e){setError(e.message)}})()},[params]);
  if(error)return <main className="shell"><a href="/">← Back to CloudWise</a><h2>{error}</h2></main>;
  if(!scenario)return <main className="shell">Loading scenario...</main>;
  return <main className="shell"><header className="topbar"><a className="brand" href="/">☁ CloudWise</a><a href="/">← Dashboard</a></header><section className="section"><span className="eyebrow">SHARED SCENARIO</span><h1>{scenario.name}</h1><p>Created {new Date(scenario.created_at).toLocaleString()}</p><div className="recommendGrid"><div className="recommendCard"><span className="eyebrow">SERVICE MODEL</span><strong>{scenario.result.recommendation.serviceModel}</strong><p>{scenario.result.recommendation.serviceReason}</p></div><div className="recommendCard"><span className="eyebrow">DEPLOYMENT MODEL</span><strong>{scenario.result.recommendation.deploymentModel}</strong><p>{scenario.result.recommendation.deploymentReason}</p></div></div><div className="panel"><h2>Monthly costs</h2><div className="tableWrap"><table><thead><tr><th>Option</th><th>Compute</th><th>Storage</th><th>Transfer</th><th>Total</th></tr></thead><tbody>{scenario.result.costs.map(c=><tr key={c.option}><td>{c.option}</td><td>{money(c.compute)}</td><td>{money(c.storage)}</td><td>{money(c.transfer)}</td><td className="total">{money(c.total)}</td></tr>)}</tbody></table></div></div></section></main>;
}
