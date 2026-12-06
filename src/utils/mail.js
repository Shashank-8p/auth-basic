//to craft mail - mailgen
import Mailgen from "mailgen";
//to send mail - nodemailer
import nodemailer from "nodemailer";

const sendMail = async (options) => {
    const mailgenerator = new Mailgen({
    theme: "default",
    product: {
        name: "Task Manager",
        link: "https://mailgen.js/",
    }}
)

var emailText = mailgenerator.generatePlaintext(options.mailGenContent)
var htmlText = mailgenerator.generate(options.mailGenContent)

const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_HOST,
    port: process.env.MAILTRAP_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.MAILTRAP_USERNAME,
        pass: process.env.MAILTRAP_PASSWORD,
    }
});

const mail = {
    from: process.env.MAILTRAP_SENDERMAIL,
    to: options.email,
    subject: options.subject,
    text: emailText,
    html: htmlText
};

try {
    await transporter.sendMail(mail)
} catch (error) {
    console.error("Email failed", error )
}
}

const emailVerifcationMailGenContent = (username, verificationURL) => {
    return {
        body: {
            name: username,
            intro: "Welcome to our App!!",
            action: {
                instruction: "To get Started",
                button: {
                    color: "#22bc66",
                    text: "Verify your email",
                    link: verificationURL,
                }
            },
            outro: "Need help!"
        }
    }
}//factory function

// sendMail({
//     email: user.email,
//     subject: "aaa",
//     mailGenContent: emailVerifcationMailGenContent(
//         username,
//         ``
//     )
// })

export { sendMail, emailVerifcationMailGenContent }
