// function  generateOtp (){
//      return Math.floor(100000+ Math.random() * 900000 ).toString();
// }  
//  function  generateOtp (otp){
//     return 

// }

// Generate 6-digit OTP
 export   function generateOtp() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Return HTML template with OTP
 export function generateOtpEmailTemplate(otp) {
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>OTP Verification</title>
    </head>
    <body style="font-family: Arial, sans-serif; background:#f4f4f4; padding:20px;">
        <div style="max-width:500px; margin:auto; background:#fff; padding:20px; border-radius:10px;">
            <h2 style="color:#333;">Email Verification</h2>

            <p>Hello,</p>

            <p>Your One-Time Password (OTP) is:</p>

            <h1 style="text-align:center; color:#007bff; letter-spacing:5px;">
                ${otp}
            </h1>

            <p>This OTP is valid for <strong>10 minutes</strong>.</p>

            <p>If you didn't request this OTP, please ignore this email.</p>

            <hr>

            <p style="font-size:12px; color:gray;">
                This is an automated email. Please do not reply.
            </p>
        </div>
    </body>
    </html>
    `;
}