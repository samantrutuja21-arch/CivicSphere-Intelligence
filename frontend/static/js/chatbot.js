document.addEventListener("DOMContentLoaded", () => {

    const chatMessages = document.getElementById("chatMessages");
    const chatInput = document.getElementById("chatInput");
    const sendButton = document.getElementById("sendButton");


    // =========================================================
    // GET LOGIN TOKEN
    // =========================================================

    function getToken() {

        return (
            localStorage.getItem("access_token") ||
            localStorage.getItem("token")
        );

    }


    // =========================================================
    // ADD MESSAGE TO CHAT
    // =========================================================

    function addMessage(message, sender) {

        if (!chatMessages) {
            return;
        }


        const messageWrapper =
            document.createElement("div");

        messageWrapper.classList.add(
            "message-wrapper",
            sender
        );


        const avatar =
            document.createElement("div");

        avatar.classList.add("message-avatar");

        if (sender === "bot") {

            avatar.textContent = "🤖";

        } else {

            avatar.textContent = "👤";

        }


        const messageBubble =
            document.createElement("div");

        messageBubble.classList.add("message");


        // Remove accidental thinking text
        if (sender === "bot") {

            message = message
                .replace(
                    /<think>[\s\S]*?<\/think>/gi,
                    ""
                )
                .replace(
                    /<think>[\s\S]*/gi,
                    ""
                )
                .trim();

        }


        messageBubble.textContent = message;


        messageWrapper.appendChild(avatar);
        messageWrapper.appendChild(messageBubble);

        chatMessages.appendChild(messageWrapper);


        chatMessages.scrollTop =
            chatMessages.scrollHeight;

    }


    // =========================================================
    // TYPING INDICATOR
    // =========================================================

    function showTyping() {

        if (!chatMessages) {
            return;
        }


        hideTyping();


        const wrapper =
            document.createElement("div");

        wrapper.id = "typingIndicator";

        wrapper.classList.add(
            "message-wrapper",
            "bot"
        );


        const avatar =
            document.createElement("div");

        avatar.classList.add(
            "message-avatar"
        );

        avatar.textContent = "🤖";


        const message =
            document.createElement("div");

        message.classList.add(
            "message",
            "typing"
        );


        message.innerHTML = `
            <span></span>
            <span></span>
            <span></span>
        `;


        wrapper.appendChild(avatar);
        wrapper.appendChild(message);


        chatMessages.appendChild(wrapper);


        chatMessages.scrollTop =
            chatMessages.scrollHeight;

    }


    // =========================================================
    // HIDE TYPING
    // =========================================================

    function hideTyping() {

        const typing =
            document.getElementById(
                "typingIndicator"
            );

        if (typing) {
            typing.remove();
        }

    }


    // =========================================================
    // SEND MESSAGE
    // =========================================================

    async function sendMessage() {

        if (!chatInput) {
            return;
        }


        const message =
            chatInput.value.trim();


        if (!message) {
            return;
        }


        // Show user message
        addMessage(
            message,
            "user"
        );


        // Clear input
        chatInput.value = "";


        // Disable button
        if (sendButton) {
            sendButton.disabled = true;
        }


        // Show typing
        showTyping();


        try {

            const token =
                getToken();


            const headers = {
                "Content-Type":
                    "application/json"
            };


            if (token) {

                headers["Authorization"] =
                    `Bearer ${token}`;

            }


            console.log(
                "Sending message to CivicSphere AI:",
                message
            );


            const response =
                await fetch(
                    "/chat/",
                    {
                        method: "POST",
                        headers: headers,
                        body: JSON.stringify({
                            message: message
                        })
                    }
                );


            hideTyping();


            console.log(
                "Chat API status:",
                response.status
            );


            if (!response.ok) {

                let errorMessage =
                    "Sorry, I couldn't process your request.";


                try {

                    const error =
                        await response.json();

                    console.error(
                        "Chat API error:",
                        error
                    );


                    if (error.detail) {

                        errorMessage =
                            typeof error.detail === "string"
                                ? error.detail
                                : "Unable to process your request.";

                    }

                } catch (error) {

                    console.error(error);

                }


                addMessage(
                    errorMessage,
                    "bot"
                );

                return;

            }


            const data =
                await response.json();


            console.log(
                "CivicSphere AI response:",
                data
            );


            addMessage(
                data.response ||
                "I couldn't generate a response.",
                "bot"
            );


        } catch (error) {

            hideTyping();


            console.error(
                "Chatbot error:",
                error
            );


            addMessage(
                "Unable to connect to CivicSphere AI. Please make sure the server is running.",
                "bot"
            );


        } finally {

            if (sendButton) {
                sendButton.disabled = false;
            }


            if (chatInput) {
                chatInput.focus();
            }

        }

    }


    // =========================================================
    // SEND BUTTON
    // =========================================================

    if (sendButton) {

        sendButton.addEventListener(
            "click",
            sendMessage
        );

    }


    // =========================================================
    // ENTER KEY
    // =========================================================

    if (chatInput) {

        chatInput.addEventListener(
            "keydown",
            (event) => {

                if (
                    event.key === "Enter" &&
                    !event.shiftKey
                ) {

                    event.preventDefault();

                    sendMessage();

                }

            }
        );

    }


    // =========================================================
    // QUICK CHAT OPTIONS
    // =========================================================

    document
        .querySelectorAll(".quick-option")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const message =
                        button.dataset.message;


                    if (!message) {
                        return;
                    }


                    chatInput.value =
                        message;


                    sendMessage();

                }
            );

        });


    // =========================================================
    // REGISTER NOW
    // =========================================================

    const registerButton =
        document.getElementById(
            "registerNowButton"
        );


    if (registerButton) {

        registerButton.addEventListener(
            "click",
            () => {

                window.location.href =
                    "/complaints";

            }
        );

    }


    // =========================================================
    // NO THANKS
    // =========================================================

    const noThanksButton =
        document.getElementById(
            "noThanksButton"
        );


    if (noThanksButton) {

        noThanksButton.addEventListener(
            "click",
            () => {

                addMessage(
                    "No problem! 😊 I'm here whenever you need help with a civic issue.",
                    "bot"
                );

            }
        );

    }


    // =========================================================
    // TRACK EXISTING COMPLAINT
    // =========================================================

    const trackButton =
        document.getElementById(
            "trackComplaintButton"
        );


    if (trackButton) {

        trackButton.addEventListener(
            "click",
            () => {

                window.location.href =
                    "/complaints";

            }
        );

    }


});