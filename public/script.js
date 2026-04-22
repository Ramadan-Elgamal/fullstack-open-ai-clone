// DOM Elements
const messagesContainer = document.getElementById("messagesContainer");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const errorMsg = document.getElementById("errorMsg");
const chatList = document.getElementById("chatList");
const newChatBtn = document.getElementById("newChatBtn");
const deleteChatBtn = document.getElementById("deleteChatBtn");
const toggleSidebarBtn = document.getElementById("toggleSidebarBtn");
const modelSelect = document.getElementById("modelSelect");
const sidebar = document.querySelector(".sidebar");

const CHATS_STORAGE_KEY = "allChats";
const CURRENT_CHAT_STORAGE_KEY = "currentChatId";
const SELECTED_MODEL_STORAGE_KEY = "selectedModel";

let allChats = {};
let currentChatId = null;
let selectedModel = "gpt-4o-mini";
let isLoading = false;

document.addEventListener("DOMContentLoaded", () => {
  loadModelPreference();
  loadAllChats();
  attachEventListeners();
  autoResizeTextarea();

  if (Object.keys(allChats).length === 0) {
    createNewChat();
  }
});

function attachEventListeners() {
  sendBtn.addEventListener("click", sendMessage);
  messageInput.addEventListener("keydown", handleKeyPress);
  messageInput.addEventListener("input", autoResizeTextarea);
  newChatBtn.addEventListener("click", createNewChat);
  deleteChatBtn.addEventListener("click", deleteCurrentChat);
  toggleSidebarBtn.addEventListener("click", toggleSidebar);
  modelSelect.addEventListener("change", changeModel);
}

function handleKeyPress(e) {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function autoResizeTextarea() {
  messageInput.style.height = "auto";
  messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + "px";
}

function loadModelPreference() {
  const saved = localStorage.getItem(SELECTED_MODEL_STORAGE_KEY);
  if (saved) {
    selectedModel = saved;
    modelSelect.value = saved;
  }
}

function changeModel(e) {
  selectedModel = e.target.value;
  localStorage.setItem(SELECTED_MODEL_STORAGE_KEY, selectedModel);
}

function generateChatId() {
  return "chat_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
}

function generateChatTitle(firstMessage) {
  const title = firstMessage.substring(0, 50);
  return title.length < firstMessage.length ? title + "..." : title;
}

function createNewChat() {
  const chatId = generateChatId();
  allChats[chatId] = {
    id: chatId,
    title: "New Chat",
    timestamp: new Date().toISOString(),
    messages: [],
  };

  currentChatId = chatId;
  saveAllChats();
  renderChatList();
  loadCurrentChat();
  messageInput.focus();
}

function switchToChat(chatId) {
  if (!allChats[chatId]) return;

  currentChatId = chatId;
  localStorage.setItem(CURRENT_CHAT_STORAGE_KEY, chatId);
  renderChatList();
  loadCurrentChat();
  messageInput.focus();
  closeSidebarOnMobile();
}

function deleteCurrentChat() {
  if (!currentChatId) return;

  if (confirm("Delete this chat? This cannot be undone.")) {
    delete allChats[currentChatId];
    saveAllChats();

    // Switch to another chat or create new one
    const remainingChats = Object.keys(allChats);
    if (remainingChats.length > 0) {
      switchToChat(remainingChats[0]);
    } else {
      createNewChat();
    }

    renderChatList();
  }
}

function deleteChat(chatId, e) {
  e.stopPropagation();

  if (confirm("Delete this chat? This cannot be undone.")) {
    delete allChats[chatId];
    saveAllChats();

    if (currentChatId === chatId) {
      const remainingChats = Object.keys(allChats);
      if (remainingChats.length > 0) {
        switchToChat(remainingChats[0]);
      } else {
        createNewChat();
      }
    } else {
      renderChatList();
    }
  }
}

function loadCurrentChat() {
  if (!currentChatId || !allChats[currentChatId]) return;

  const chat = allChats[currentChatId];
  renderMessageHistory(chat.messages);
}

function getCurrentChat() {
  if (!currentChatId || !allChats[currentChatId]) return null;
  return allChats[currentChatId];
}

function renderChatList() {
  chatList.innerHTML = "";

  const sortedChats = Object.values(allChats).sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp),
  );

  sortedChats.forEach((chat) => {
    const chatItem = document.createElement("div");
    chatItem.className =
      "chat-item" + (chat.id === currentChatId ? " active" : "");

    const textDiv = document.createElement("div");
    textDiv.className = "chat-item-text";
    textDiv.textContent = chat.title;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "chat-item-delete";
    deleteBtn.textContent = "🗑️";
    deleteBtn.addEventListener("click", (e) => deleteChat(chat.id, e));

    chatItem.appendChild(textDiv);
    chatItem.appendChild(deleteBtn);
    chatItem.addEventListener("click", () => switchToChat(chat.id));

    chatList.appendChild(chatItem);
  });
}

async function sendMessage() {
  const userMessage = messageInput.value.trim();
  if (!userMessage || isLoading) return;

  const chat = getCurrentChat();
  if (!chat) return;

  clearError();

  addMessageToUI("user", userMessage);
  chat.messages.push({ role: "user", content: userMessage });

  if (chat.messages.length === 1) {
    chat.title = generateChatTitle(userMessage);
    renderChatList();
  }

  messageInput.value = "";
  messageInput.style.height = "auto";

  showLoadingIndicator();
  isLoading = true;
  sendBtn.disabled = true;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: chat.messages,
        model: selectedModel,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    const data = await response.json();
    const assistantMessage = data.message;

    removeLoadingIndicator();

    addMessageToUI("assistant", assistantMessage);
    chat.messages.push({ role: "assistant", content: assistantMessage });

    saveAllChats();
    scrollToBottom();
  } catch (error) {
    removeLoadingIndicator();
    showError(error.message);
    console.error("Error:", error);
    chatHistory.pop();
  } finally {
    isLoading = false;
    sendBtn.disabled = false;
    messageInput.focus();
  }
}

function addMessageToUI(role, content) {
  const messageDiv = document.createElement("div");
  messageDiv.className = `message ${role}`;

  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  bubble.textContent = content;

  messageDiv.appendChild(bubble);
  messagesContainer.appendChild(messageDiv);

  scrollToBottom();
}

function showLoadingIndicator() {
  const loadingDiv = document.createElement("div");
  loadingDiv.className = "message assistant";
  loadingDiv.innerHTML = `
    <div class="loading-indicator">
      <div class="loading-dot"></div>
      <div class="loading-dot"></div>
      <div class="loading-dot"></div>
    </div>
  `;
  loadingDiv.id = "loadingIndicator";
  messagesContainer.appendChild(loadingDiv);
  scrollToBottom();
}

function removeLoadingIndicator() {
  const loading = document.getElementById("loadingIndicator");
  if (loading) loading.remove();
}

function renderMessageHistory(messages) {
  messagesContainer.innerHTML = "";
  messages.forEach((msg) => {
    addMessageToUI(msg.role, msg.content);
  });
}

function scrollToBottom() {
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function showError(message) {
  errorMsg.textContent = "❌ " + message;
  errorMsg.style.display = "block";
}

function clearError() {
  errorMsg.textContent = "";
  errorMsg.style.display = "none";
}

// Storage Functions
function saveAllChats() {
  localStorage.setItem(CHATS_STORAGE_KEY, JSON.stringify(allChats));
  localStorage.setItem(CURRENT_CHAT_STORAGE_KEY, currentChatId);
}

function loadAllChats() {
  const saved = localStorage.getItem(CHATS_STORAGE_KEY);
  if (saved) {
    try {
      allChats = JSON.parse(saved);
    } catch (error) {
      console.error("Error loading chats:", error);
      allChats = {};
    }
  }

  const savedChatId = localStorage.getItem(CURRENT_CHAT_STORAGE_KEY);
  if (savedChatId && allChats[savedChatId]) {
    currentChatId = savedChatId;
  } else {
    currentChatId = Object.keys(allChats)[0] || null;
  }

  renderChatList();
  if (currentChatId) {
    loadCurrentChat();
  }
}

// Mobile sidebar toggle
function toggleSidebar() {
  sidebar.classList.toggle("open");
}

function closeSidebarOnMobile() {
  if (window.innerWidth <= 768) {
    sidebar.classList.remove("open");
  }
}

window.addEventListener("resize", () => {
  if (window.innerWidth > 768) {
    sidebar.classList.remove("open");
  }
});
