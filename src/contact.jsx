import React, {useState} from 'react'
import {createRoot} from 'react-dom/client'

function ContactForm() {
  const [status,setStatus] = useState('Messages are saved on this computer. To send an email, choose Open email draft.')
  const [busy,setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const values = Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]))
    if (!values.name || !values.message) return setStatus('Enter your name and a message.')
    if (event.nativeEvent.submitter?.value==='email') {
      const subject = 'Portfolio enquiry from '+values.name
      const body = values.message+'\n\n'+values.name+'\n'+values.email
      location.href=document.getElementById('email').href+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
      return setStatus('Review and send the draft in your email app.')
    }
    setBusy(true)
    setStatus('Saving message…')
    try {
      const res = await fetch('/api/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values),signal:AbortSignal.timeout(10000)})
      if(res.status===429) return setStatus('Too many messages. Please try again in a minute.')
      if(res.status===400) return setStatus('Check your name, email address and message.')
      if(res.status!==201 || !(await res.json()).saved) throw Error()
      form.reset()
      setStatus('Message saved in the local inbox. No email was sent.')
    } catch {
      setStatus('Could not confirm the save. Check the local server or open an email draft.')
    } finally {setBusy(false)}
  }
  return <form id="compose" onSubmit={submit}>
    <div className="fields">
      <label>Your name<input disabled={busy} name="name" id="sender" required autoComplete="name" maxLength={70}/></label>
      <label>Your email<input disabled={busy} name="email" id="reply" type="email" required autoComplete="email" maxLength={150}/></label>
    </div>
    <label>Message<textarea disabled={busy} name="message" id="note" rows={3} required maxLength={900} placeholder="What would you like to discuss?"/></label>
    <div className="actions">
      <button disabled={busy} className="btn solid" value="save" type="submit">Save message</button>
      <button disabled={busy} className="btn" value="email" type="submit">Open email draft</button>
    </div>
    <small id="mailState" role="status">{status}</small>
  </form>
}
const mount=document.createElement('div')
mount.style.minWidth='0'
document.getElementById('compose').replaceWith(mount)
createRoot(mount).render(<ContactForm/>)
