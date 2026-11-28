// Vercel Serverless Function — sends contact form data via Brevo API
// Your Brevo API key is stored as an environment variable (BREVO_API_KEY) in Vercel dashboard

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  try {
    const { fullname, email, mobile, message } = req.body;

    // Validate required fields
    if (!fullname || !email || !mobile || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Send email via Brevo API (API key is in Vercel environment variables)
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': process.env.BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: 'Portfolio Contact Form',
          email: 'jalakpatel510@gmail.com',
        },
        to: [
          {
            email: 'jalakpatel510@gmail.com',
            name: 'Jalak Ughareja',
          },
        ],
        replyTo: {
          email: email,
          name: fullname,
        },
        subject: `Portfolio Contact: ${fullname}`,
        htmlContent: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #333; border-bottom: 2px solid #FFDB70; padding-bottom: 10px;">
              New Contact Form Submission
            </h2>
            <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
              <tr>
                <td style="padding: 12px; font-weight: bold; color: #555; border-bottom: 1px solid #eee; width: 120px;">Name:</td>
                <td style="padding: 12px; color: #333; border-bottom: 1px solid #eee;">${fullname}</td>
              </tr>
              <tr>
                <td style="padding: 12px; font-weight: bold; color: #555; border-bottom: 1px solid #eee;">Email:</td>
                <td style="padding: 12px; color: #333; border-bottom: 1px solid #eee;">
                  <a href="mailto:${email}" style="color: #0066cc;">${email}</a>
                </td>
              </tr>
              <tr>
                <td style="padding: 12px; font-weight: bold; color: #555; border-bottom: 1px solid #eee;">Mobile:</td>
                <td style="padding: 12px; color: #333; border-bottom: 1px solid #eee;">
                  <a href="tel:${mobile}" style="color: #0066cc;">${mobile}</a>
                </td>
              </tr>
              <tr>
                <td style="padding: 12px; font-weight: bold; color: #555; vertical-align: top;">Message:</td>
                <td style="padding: 12px; color: #333; line-height: 1.6;">${message.replace(/\n/g, '<br>')}</td>
              </tr>
            </table>
            <p style="margin-top: 20px; font-size: 12px; color: #999;">
              Sent from your portfolio website contact form
            </p>
          </div>
        `,
      }),
    });

    if (response.ok) {
      return res.status(200).json({ message: 'Email sent successfully' });
    } else {
      const errorData = await response.text();
      console.error('Brevo API error:', errorData);
      return res.status(500).json({ error: 'Failed to send email' });
    }
  } catch (error) {
    console.error('Function error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
