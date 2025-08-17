document.addEventListener("DOMContentLoaded", () => {
  const chatForm = document.getElementById("chat-form");
  const userInput = document.getElementById("user-input");
  const chatBox = document.getElementById("chat-box");

  /**
   * Appends a message to the chat box and scrolls to the bottom.
   * @param {string} sender - The sender of the message ('user' or 'bot').
   * @param {string} message - The content of the message.
   * @returns {HTMLElement} The newly created message element.
   */
  function appendMessage(sender, message) {
    const messageDiv = document.createElement("div");
    // Add classes for styling: 'message' and either 'user' or 'bot'
    messageDiv.classList.add("message", sender);

    const senderName = sender === "user" ? "You" : "Gemini";
    const senderStrong = document.createElement("strong");
    senderStrong.textContent = `${senderName}: `;
    messageDiv.appendChild(senderStrong);

    // Append the message content as a text node for security
    messageDiv.appendChild(document.createTextNode(message));

    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    return messageDiv;
  }

  chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const userMessage = userInput.value.trim();

    if (!userMessage) {
      return;
    }

    // 1. Add the user's message to the chat box.
    appendMessage("user", userMessage);
    userInput.value = "";

    // 2. Show a temporary "Thinking..." bot message.
    const thinkingDiv = appendMessage("bot", "Thinking...");

    try {
      // 3. Send the user's message as a POST request to the backend.
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: userMessage }],
        }),
      });

      // 4. Handle the response from the server.
      if (!response.ok) {
        // Try to get more specific error from server response body
        const errorData = await response.json().catch(() => null);
        const errorMessage =
          errorData?.error ||
          `Failed to get response from server. Status: ${response.status}`;
        throw new Error(errorMessage);
      }

      const data = await response.json();

      // 5. Replace "Thinking..." with the AI's reply or an error.
      if (data && data.result) {
        // Success: Update the thinking message with the AI's reply.
        thinkingDiv.innerHTML = `<strong>Gemini:</strong> `;
        thinkingDiv.appendChild(document.createTextNode(data.result));
      } else {
        // Response OK, but no 'result' property found.
        thinkingDiv.innerHTML = `<strong>Error:</strong> Sorry, no response received.`;
      }
    } catch (error) {
      console.error("Error:", error);
      // Gagal fetch atau terjadi error di server
      thinkingDiv.innerHTML = `<strong>Error:</strong> ${
        error.message || "Failed to get response from server."
      }`;
    } finally {
      // Ensure the chat box is always scrolled to the bottom.
      chatBox.scrollTop = chatBox.scrollHeight;
    }
  });
});
