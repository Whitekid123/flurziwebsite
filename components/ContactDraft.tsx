"use client";
import {useCallback, useEffect, useRef, useState} from "react";
import Link from "next/link";
import Script from "next/script";
import {COMPANY,platforms} from "@/lib/site-content";
import {enquiryTopics} from "@/lib/contact-topics";
declare global { interface Window { turnstile?: {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void; remove: (id: string) => void;
}; } }
export default function ContactDraft({enabled, siteKey, initialTopic, creator = false}: {enabled: boolean; siteKey: string; initialTopic: string; creator?: boolean}) {
  const [topic, setTopic] = useState(initialTopic), [token, setToken] = useState("");
  const [state, setState] = useState<"idle"|"sending"|"success"|"error">("idle"), [message, setMessage] = useState("");
  const container = useRef<HTMLDivElement>(null), widget = useRef<string|undefined>(undefined);
  const requestId = useRef(""), submitting = useRef(false), status = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    return () => { if (widget.current) { window.turnstile?.remove(widget.current); widget.current = undefined; } };
  }, []);
  useEffect(() => {setTopic(initialTopic);}, [initialTopic]);
  const renderChallenge = useCallback(() => {
    if (!container.current || !window.turnstile || widget.current) return;
    widget.current = window.turnstile.render(container.current, {sitekey: siteKey, action: "contact", size: "flexible",
      callback: (value: string) => {setToken(value);},
      "expired-callback": () => setToken(""),
      "error-callback": () => {setToken(""); setState("error"); setMessage("The security check could not load. Please check your connection and try again.");},
    });
  }, [siteKey]);
  if (!enabled) return <div className="hq-contact-draft hq-contact-unavailable">
    <span className="hq-eyebrow">CONTACT BY EMAIL</span>
    <h2>{initialTopic}</h2>
    <p>Open your email app to write to Flurzi Limited. We’ll fill in the subject for you.</p>
    <a className="hq-link" href={"mailto:"+COMPANY.email+"?subject="+encodeURIComponent(initialTopic)+(creator?"&body="+encodeURIComponent("Name:\nCreator profile URL:\nMain platform:\nHow I would promote the podcast:\n"):"")}>Write an email ↗</a>
    <p>You can also copy our address <strong style={{overflowWrap:"anywhere"}}>{COMPANY.email}</strong></p>
    {!creator && <Link className="hq-link" href="/products">Find product support ↗</Link>}
  </div>;
  return <form className="hq-contact-draft" aria-busy={state === "sending"} onChange={() => {requestId.current = ""; if (state !== "sending") {setState("idle"); setMessage("");}}} onSubmit={async event => {
    event.preventDefault();
    if (submitting.current || !token) return;
    submitting.current = true; setState("sending"); setMessage("");
    const form = event.currentTarget, data = Object.fromEntries(new FormData(form));
    if (!requestId.current) requestId.current = crypto.randomUUID();
    try {
      const response = await fetch("/api/contact", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({...data, token, requestId: requestId.current}), signal: AbortSignal.timeout(25000)});
      const result = await response.json();
      setMessage(result.message || "We could not confirm delivery. Please try again.");
      if (response.ok) {
        setState("success"); form.reset(); requestId.current = "";
        window.dispatchEvent(new Event("flurzi:enquiry-sent"));
      } else setState("error");
    } catch {setState("error"); setMessage("We could not confirm delivery. Your text is still here; please try again.");}
    finally {
      submitting.current = false; setToken("");
      if (widget.current) window.turnstile?.reset(widget.current);
      requestAnimationFrame(() => status.current?.focus());
    }
  }}>
    <fieldset disabled={state === "sending"}>
      {creator ? <input type="hidden" name="topic" value={initialTopic}/> : <label htmlFor="contact-topic">What would you like to discuss?<select id="contact-topic" name="topic" value={topic} onChange={e => setTopic(e.target.value)}>{[...Object.values(enquiryTopics), ...platforms.map(p => p.enquiry)].map(t => <option key={t}>{t}</option>)}</select></label>}
      <div className="hq-form-row"><label htmlFor="contact-name">Name<input id="contact-name" name="name" autoComplete="name" required maxLength={120}/></label><label htmlFor="contact-email">Email<input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={200}/></label></div>
      <label htmlFor="contact-organisation">Organisation <span>(optional)</span><input id="contact-organisation" name="organisation" autoComplete="organization" maxLength={160}/></label>
      <label htmlFor="contact-message">{creator ? "Your creator profile and promotion idea" : "Your enquiry"}<textarea id="contact-message" name="message" rows={6} required maxLength={5000} placeholder={creator ? "Include your public profile link, main platform and how you’d share the podcast." : "Tell us what you would like to discuss."}/></label>
      <div className="hq-contact-trap" aria-hidden="true"><label>Leave this blank<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
      <p className="hq-form-explanation">We use your details to respond to this enquiry. Please do not include passwords, payment details or sensitive worker records. <Link href="/privacy-policy">Privacy information</Link></p>
      <div ref={container} className="hq-contact-challenge"/>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={renderChallenge} onError={() => {setState("error"); setMessage("The security check could not load. Please reload this page to try again.");}}/>
      {!token && state !== "success" && <p className="hq-form-explanation">Complete the security check to enable sending.</p>}
      <button type="submit" className="hq-solid-link" disabled={!token || state === "sending"}>{state === "sending" ? "Sending enquiry..." : "Send enquiry"} <span aria-hidden="true">&#8599;</span></button>
    </fieldset>
    {message && <p tabIndex={-1} ref={status} role={state === "error" ? "alert" : "status"} className="hq-draft-status">{message}</p>}
    <noscript><p>JavaScript is needed for the security check. You can write to the registered postal address shown on this page.</p></noscript>
  </form>;
}
