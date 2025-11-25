const express = require("express");
const app = express();
app.use(express.json());

const VERIFY_TOKEN = "your_verify_token";
const PAGE_TOKEN = "your_page_access_token";

app.get("/webhook", (req, res) => {
    let mode = req.query["hub.mode"];
    let token = req.query["hub.verify_token"];
    let challenge = req.query["hub.challenge"];

    if (mode === "subscribe" && token === VERIFY_TOKEN) {
        res.status(200).send(challenge);
    } else {
        res.sendStatus(403);
    }
});

app.post("/webhook", (req, res) => {
    let body = req.body;

    if (body.object === "page") {
        body.entry.forEach(entry => {
            let event = entry.messaging[0];
            let sender = event.sender.id;

            if (event.message && event.message.text) {
                sendMessage(sender, "Bạn vừa nói: " + event.message.text);
            }
        });

        res.status(200).send("EVENT_RECEIVED");
    } else {
        res.sendStatus(404);
    }
});

function sendMessage(sender, text) {
    const request = require("request");
    request({
        url: "https://graph.facebook.com/v16.0/me/messages",
        qs: { access_token: PAGE_TOKEN },
        method: "POST",
        json: {
            recipient: { id: sender },
            message: { text: text }
        }
    });
}

app.listen(3000, () => console.log("Bot đang chạy!"));
