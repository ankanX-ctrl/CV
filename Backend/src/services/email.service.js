
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,

    auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASSWORD
    }
});

export const sendPasswordResetEmail = async (email, resetURL) => {
    try {
        const info = await transporter.sendMail({
            from: `"AI Resume Builder" <${process.env.SMTP_EMAIL}>`,
            to: email,
            subject: "Reset Your Password - AI Resume Builder",

            text: `
                You requested a password reset.

                Click the following link to reset your password:

                ${resetURL}

                This link will expire in 15 minutes.

                If you did not request this, please ignore this email.
            `,

            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px;">

                    <h2>Password Reset Request</h2>

                    <p>
                        We received a request to reset your
                        AI Resume Builder account password.
                    </p>

                    <p>
                        Click the button below to reset your password:
                    </p>

                    <a
                        href="${resetURL}"
                        style="
                            display: inline-block;
                            padding: 12px 24px;
                            background: #2563eb;
                            color: white;
                            text-decoration: none;
                            border-radius: 6px;
                        "
                    >
                        Reset Password
                    </a>

                    <p style="margin-top: 20px;">
                        This link will expire in 15 minutes.
                    </p>

                    <p>
                        If you did not request a password reset,
                        you can safely ignore this email.
                    </p>

                </div>
            `
        });

        console.log("Password reset email sent:", info.messageId);

        return info;

    } catch (error) {
        console.error("Email Sending Error:", error);
        throw new Error("Failed to send password reset email");
    }
};

export default transporter;
