/** Optional: emails are sent through Resend when RESEND_API_KEY and EMAIL_FROM are set. */
export const emailReady = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)

export async function sendEmail(to: string, subject: string, text: string) {
  if (!emailReady()) return
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) console.error('Email was not accepted:', res.status)
  } catch (error) {
    console.error('Email failed:', (error as Error).message)
  }
}

export async function notifyStore(subject: string, text: string) {
  if (process.env.STORE_EMAIL) await sendEmail(process.env.STORE_EMAIL, subject, text)
}
