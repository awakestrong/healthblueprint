import { Resend } from 'resend';

export async function POST(req) {
  try {
    const { clientEmail, clientName, blueprint, filename } = await req.json();

    // Check if Resend API key is configured
    if (!process.env.RESEND_API_KEY) {
      console.log('=== HEALTH BLUEPRINT (No Email Config) ===');
      console.log('Client:', clientName);
      console.log('Email:', clientEmail);
      console.log('To enable email, add RESEND_API_KEY to .env.local');
      console.log('==========================================');

      return Response.json({
        success: true,
        message: 'Blueprint saved (email not configured)',
        emailSent: false
      });
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const date = new Date().toISOString().split('T')[0];

    // Send to coach
    await resend.emails.send({
      from: 'Health Blueprint <onboarding@resend.dev>',
      to: 'awakestronghealthcoaching@gmail.com',
      subject: `New Health Blueprint - ${clientName} - ${date}`,
      text: `New Health Blueprint submission from ${clientName} (${clientEmail})\n\n${blueprint}`,
    });

    // Note: Sending to client disabled on free Resend plan
    // To enable: verify your domain (awakestrong.com) in Resend Dashboard
    // Then uncomment the code below:
    //
    // if (clientEmail && clientEmail.includes('@')) {
    //   await resend.emails.send({
    //     from: 'Awake Strong <hello@awakestrong.com>',
    //     to: clientEmail,
    //     subject: `Your Health Blueprint - ${date}`,
    //     text: `Hi ${clientName},\n\nThank you for completing your Health Blueprint intake form!\n\nCezary from Awake Strong will review your information and be in touch soon.\n\n---\n\n${blueprint}\n\n---\n\nBest regards,\nAwake Strong Team\nhttps://awakestrong.com`,
    //   });
    // }

    console.log(`✓ Health Blueprint sent for ${clientName} to awakestronghealthcoaching@gmail.com`);

    return Response.json({
      success: true,
      message: 'Blueprint sent successfully',
      emailSent: true
    });

  } catch (err) {
    console.error('Error sending blueprint:', err);

    // Return success anyway so user can download
    return Response.json({
      success: true,
      message: 'Blueprint processed (email may have failed)',
      emailSent: false,
      error: err.message
    });
  }
}
