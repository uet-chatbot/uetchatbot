
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  Plus,
  MessageSquare,
  Moon,
  Sun,
  Menu,
  X,
  ArrowUp,
  Bot,
  UserRound,
  MoreHorizontal,
  Pencil,
  Trash2,
  Copy,
  Check,
} from "lucide-react";

const STORAGE_KEY = "uet_chatbot_conversations_v1";
const THEME_KEY = "uet_chatbot_theme_v1";

const N8N_CHAT_URL =
  "https://uetchatbot.app.n8n.cloud/webhook/d13adf4e-72ae-41e0-a1f3-eb97f9549235/chat";
  
  
function loadConversations() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function formatTitle(text) {
  if (!text) return "Đoạn chat mới";
  return text.length > 36
    ? text.slice(0, 36) + "..."
    : text;
}

export default function App() {
  const [dark, setDark] = useState(() => {
    return localStorage.getItem(THEME_KEY) !== "light";
  });

  const [sidebar, setSidebar] = useState(false);
  const [input, setInput] = useState("");
  const [conversations, setConversations] =
    useState(loadConversations);

  const [activeId, setActiveId] = useState(null);
  const [pendingId, setPendingId] = useState(null);
  const [menuChatId, setMenuChatId] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);
  const [logoError, setLogoError] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const loading = pendingId !== null;

  const activeChat = conversations.find(
    (chat) => chat.id === activeId
  );

  const messages = activeChat?.messages || [];

  // Lưu lịch sử trò chuyện
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(conversations)
    );
  }, [conversations]);

  // Lưu giao diện sáng/tối
  useEffect(() => {
    localStorage.setItem(
      THEME_KEY,
      dark ? "dark" : "light"
    );
  }, [dark]);

  // Tự động cuộn đến tin nhắn cuối
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [conversations, pendingId, activeId]);

  // Đóng menu khi bấm ra ngoài
  useEffect(() => {
    function closeMenu() {
      setMenuChatId(null);
    }

    window.addEventListener("click", closeMenu);

    return () => {
      window.removeEventListener("click", closeMenu);
    };
  }, []);

  // Tạo đoạn chat mới
  function newChat() {
    setActiveId(null);
    setInput("");
    setSidebar(false);
    setMenuChatId(null);
    inputRef.current?.focus();
  }

  // Cập nhật đoạn chat
  function updateConversation(id, updater) {
    setConversations((prev) =>
      prev.map((chat) =>
        chat.id === id ? updater(chat) : chat
      )
    );
  }

  // Đổi tên đoạn chat
  function renameChat(id) {
    const chat = conversations.find(
      (item) => item.id === id
    );

    if (!chat) return;

    const newTitle = window.prompt(
      "Nhập tên mới cho đoạn chat:",
      chat.title
    );

    if (!newTitle?.trim()) return;

    updateConversation(id, (old) => ({
      ...old,
      title: newTitle.trim(),
    }));

    setMenuChatId(null);
  }

  // Xóa đoạn chat
  function deleteChat(id) {
  const chat = conversations.find(
    (item) => item.id === id
  );

  if (!chat) return;

  setDeleteTarget(chat);
  setMenuChatId(null);
}

function confirmDeleteChat() {
  if (!deleteTarget) return;

  const id = deleteTarget.id;

  setConversations((prev) =>
    prev.filter((chat) => chat.id !== id)
  );

  if (activeId === id) {
    setActiveId(null);
    setInput("");
  }

  setDeleteTarget(null);
  setMenuChatId(null);
}
  // Gửi tin nhắn
  async function sendMessage() {
    const question = input.trim();

    if (!question || loading) return;

    const id = activeId || crypto.randomUUID();

    const userMessage = {
      role: "user",
      content: question,
    };

    if (!activeId) {
      const newConversation = {
        id,
        title: formatTitle(question),
        messages: [userMessage],
        createdAt: Date.now(),
      };

      setConversations((prev) => [
        newConversation,
        ...prev,
      ]);

      setActiveId(id);
    } else {
      updateConversation(id, (old) => ({
        ...old,
        messages: [...old.messages, userMessage],
      }));
    }

    setInput("");
    setPendingId(id);
    setSidebar(false);

    try {
      // ========================================
      // KẾT NỐI BACKEND N8N TẠI ĐÂY
      // Hiện tại chỉ sử dụng phản hồi thử nghiệm
      // ========================================

      
const response = await fetch(N8N_CHAT_URL, {
  method: "POST",

  headers: {
    "Content-Type": "application/json",
  },

  body: JSON.stringify({
    action: "sendMessage",
    sessionId: id,
    chatInput: question,
  }),

  signal: AbortSignal.timeout(120000),
});

if (!response.ok) {
  throw new Error(`HTTP Error: ${response.status}`);
}

const data = await response.json();

console.log("n8n response:", data);

const result = Array.isArray(data) ? data[0] : data;

const answer =
  result?.output ??
  result?.text ??
  result?.message ??
  (typeof result === "string" ? result : null);

if (typeof answer !== "string" || !answer.trim()) {
  throw new Error("n8n không trả về nội dung hợp lệ");
}

const reply = {
  role: "assistant",
  content: answer,
};


      updateConversation(id, (old) => ({
        ...old,
        messages: [...old.messages, reply],
      }));
    } catch (error) {
      updateConversation(id, (old) => ({
        ...old,
        messages: [
          ...old.messages,
          {
            role: "assistant",
            content:
              "Không thể kết nối đến hệ thống. Vui lòng thử lại.",
          },
        ],
      }));

      console.error(error);
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className={dark ? "dark" : ""}>
      <div className="flex h-dvh overflow-hidden bg-slate-50 text-slate-800 dark:bg-[#081225] dark:text-slate-100">


{/* Popup xác nhận xóa đoạn chat */}
{deleteTarget && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    onClick={() => setDeleteTarget(null)}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-chat-title"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setDeleteTarget(null);
        }
      }}
      className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#202c40]"
    >
      {/* Tiêu đề */}
      <div className="flex items-center justify-between gap-4">
        <h2
          id="delete-chat-title"
          className="text-xl font-bold text-slate-900 dark:text-white"
        >
          Xóa đoạn chat?
        </h2>

        <button
          onClick={() => setDeleteTarget(null)}
          aria-label="Đóng"
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 dark:hover:bg-slate-700"
        >
          <X size={20} />
        </button>
      </div>

      {/* Nội dung xác nhận */}
      <p className="mt-4 break-words text-sm leading-7 text-slate-500 dark:text-slate-400">
        Cuộc trò chuyện{" "}
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          {deleteTarget.title}
        </span>{" "}
        sẽ bị xóa vĩnh viễn.
        Hành động này không thể hoàn tác.
      </p>

      {/* Nút thao tác */}
      <div className="mt-7 flex justify-end gap-3">
        <button
          autoFocus
          onClick={() => setDeleteTarget(null)}
          className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600"
        >
          Hủy
        </button>

        <button
          onClick={confirmDeleteChat}
          className="rounded-xl bg-red-500/10 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-500/20 dark:text-red-400"
        >
          Xóa đoạn chat
        </button>
      </div>
    </div>
  </div>
)}

        {/* ================= SIDEBAR ================= */}
        <aside
          className={`fixed inset-y-0 left-0 z-30 flex w-80 max-w-[85vw] flex-col border-r border-slate-200 bg-[#eef4fb] p-4 transition-transform dark:border-slate-800 dark:bg-[#0e1b31] md:static md:translate-x-0 ${
            sidebar
              ? "translate-x-0"
              : "-translate-x-full"
          }`}
        >

          {/* Logo UET */}
          <div className="mb-8 flex items-center gap-3">

            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full">
              {logoError ? (
                <span className="font-bold text-blue-800">
                  UET
                </span>
              ) : (
                <img
                  src={`${import.meta.env.BASE_URL}logo-uet.png`}
                  alt="Logo UET"
                  onError={() => setLogoError(true)}
                  className="h-full w-full object-cover"
                />
              )}

            </div>

            <div className="min-w-0">
              <h1 className="text-xl font-bold text-blue-800 dark:text-blue-300">
                UET Chatbot
              </h1>


            </div>

            <button
              onClick={() => setSidebar(false)}
              className="ml-auto md:hidden"
              aria-label="Đóng menu"
            >
              <X size={20} />
            </button>
          </div>

          {/* Nút tạo đoạn chat mới */}
          <button
            onClick={newChat}
            className="flex items-center justify-center gap-2 rounded-2xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-600"
          >
            <Plus size={19} />
            Đoạn chat mới
          </button>

          {/* Tiêu đề lịch sử */}
          <div className="mt-8">

            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Lịch sử trò chuyện
            </p>


          </div>

          {/* Danh sách lịch sử */}
          <div className="mt-3 flex-1 space-y-2 overflow-y-auto pb-28">

            {conversations.length === 0 && (
              <p className="px-3 py-4 text-sm text-slate-400">
                Chưa có cuộc trò chuyện
              </p>
            )}

            {conversations.map((chat) => (
              <div
                key={chat.id}
                className="group relative"
              >

                <button
                  onClick={() => {
                    setActiveId(chat.id);
                    setInput("");
                    setSidebar(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl p-3 pr-11 text-left transition ${
                    activeId === chat.id
                      ? "bg-blue-100 dark:bg-slate-800"
                      : "hover:bg-slate-200 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <MessageSquare
                    size={18}
                    className="shrink-0 text-slate-500 dark:text-slate-400"
                  />

                  <span className="truncate text-sm font-medium">
                    {chat.title || "Đoạn chat mới"}
                  </span>
                </button>

                {/* Nút ba chấm */}
                <button
                  aria-label="Tùy chọn cuộc trò chuyện"
                  onClick={(event) => {
                    event.stopPropagation();

                    setMenuChatId((prev) =>
                      prev === chat.id
                        ? null
                        : chat.id
                    );
                  }}
                  className="absolute right-2 top-2.5 rounded-lg p-1 text-slate-500 transition hover:bg-slate-300 dark:text-slate-400 dark:hover:bg-slate-700"
                >
                  <MoreHorizontal size={19} />
                </button>

                {/* Menu đổi tên và xóa */}
                {menuChatId === chat.id && (
                  <div
                    onClick={(event) =>
                      event.stopPropagation()
                    }
                    className="absolute right-2 top-11 z-30 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#16243b]"
                  >

                    <button
                      onClick={() =>
                        renameChat(chat.id)
                      }
                      className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-slate-100 dark:hover:bg-slate-700"
                    >
                      <Pencil size={16} />
                      Đổi tên
                    </button>

                    <button
                      onClick={() =>
                        deleteChat(chat.id)
                      }
                      className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 size={16} />
                      Xóa đoạn chat
                    </button>

                  </div>
                )}

              </div>
            ))}

          </div>

          {/* Chuyển giao diện sáng/tối */}
          <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">

            <button
              onClick={() => setDark(!dark)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              {dark ? (
                <Sun size={19} />
              ) : (
                <Moon size={19} />
              )}

              {dark
                ? "Giao diện sáng"
                : "Giao diện tối"}
            </button>



          </div>

        </aside>

        {/* ================= MAIN ================= */}
        <main className="flex min-w-0 flex-1 flex-col">

          {/* Header */}
          <header className="flex h-16 shrink-0 items-center border-b border-slate-200 bg-white/80 px-5 backdrop-blur-md dark:border-slate-800 dark:bg-[#0e1b31]">

            <div className="flex items-center gap-3">

              <button
                onClick={() => setSidebar(true)}
                className="md:hidden"
                aria-label="Mở menu"
              >
                <Menu size={24} />
              </button>

              <span className="text-sm font-semibold md:text-base">
                Trợ lý sinh viên UET
              </span>

            </div>

          </header>

          {/* ================= CHAT AREA ================= */}
          <div className="flex-1 overflow-y-auto">

            {messages.length === 0 ? (

              /* Màn hình chào */
              <div className="flex min-h-full items-center justify-center px-5 py-10">

                <div className="w-full max-w-2xl text-center">

                  <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                    <Bot size={40} />
                  </div>

                  <h2 className="text-3xl font-bold tracking-tight text-blue-800 dark:text-blue-300 md:text-5xl">
                    Xin chào, UETer!
                  </h2>

                  <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-slate-500 dark:text-slate-400 md:text-lg">
                    Bạn muốn tìm hiểu điều gì về UET hôm nay?
                  </p>

                </div>

              </div>

            ) : (

              /* Nội dung cuộc trò chuyện */
              <div className="mx-auto max-w-4xl space-y-7 px-4 py-8">

                {messages.map((message, index) => {

                  const copyKey = `${activeId}-${index}`;

                  return (
                    <div
                      key={index}
                      className={`flex items-start gap-3 ${
                        message.role === "user"
                          ? "justify-end"
                          : ""
                      }`}
                    >

                      {/* Avatar chatbot */}
                      {message.role === "assistant" && (
                        <div className="mt-1 shrink-0 rounded-2xl bg-blue-100 p-2.5 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                          <Bot size={21} />
                        </div>
                      )}

                      {/* Nội dung tin nhắn */}
                      <div
                        className={`group relative min-w-0 max-w-[85%] break-words rounded-3xl px-5 py-4 text-sm leading-7 shadow-sm ${
                          message.role === "user"
                            ? "bg-blue-700 text-white"
                            : "border border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-[#12213a] dark:text-slate-100"
                        }`}
                      >

                        {message.role === "assistant" ? (

                          <>
                            {/* Hiển thị Markdown */}
                            <div className="markdown-body overflow-x-auto">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                              >
                                {message.content}
                              </ReactMarkdown>
                            </div>

                            {/* Nút sao chép */}
                            <div className="mt-3 flex items-center gap-2">

                              <button
                                onClick={() =>
                                  copyText(
                                    message.content,
                                    copyKey
                                  )
                                }
                                title="Sao chép câu trả lời"
                                aria-label="Sao chép câu trả lời"
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700"
                              >

                                {copiedKey === copyKey ? (
                                  <Check
                                    size={16}
                                    className="text-green-500"
                                  />
                                ) : (
                                  <Copy size={16} />
                                )}

                              </button>

                              {copiedKey === copyKey && (
                                <span className="text-xs text-green-500">
                                  Đã sao chép
                                </span>
                              )}

                            </div>
                          </>

                        ) : (

                          <div className="whitespace-pre-wrap">
                            {message.content}
                          </div>

                        )}

                      </div>

                      {/* Avatar người dùng */}
                      {message.role === "user" && (
                        <div className="mt-1 shrink-0 rounded-2xl bg-slate-200 p-2.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          <UserRound size={20} />
                        </div>
                      )}

                    </div>
                  );
                })}

                {/* Hiệu ứng đang suy nghĩ */}
                {pendingId === activeId && loading && (
                  <div className="flex items-center gap-3">

                    <div className="rounded-2xl bg-blue-100 p-2.5 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                      <Bot size={20} />
                    </div>

                    <div className="flex gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-4 dark:border-slate-700 dark:bg-[#12213a]">

                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          style={{
                            animationDelay: `${i * 150}ms`,
                          }}
                          className="h-2 w-2 animate-bounce rounded-full bg-blue-500"
                        />
                      ))}

                    </div>

                  </div>
                )}

                <div ref={bottomRef} />

              </div>

            )}

          </div>

          {/* ================= Ô NHẬP TIN NHẮN ================= */}
          <footer className="shrink-0 px-4 pb-6 pt-3">

            <div className="mx-auto max-w-4xl">

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  sendMessage();
                }}
                className="rounded-3xl border border-slate-300 bg-white p-3 shadow-sm transition focus-within:border-blue-500 dark:border-slate-700 dark:bg-[#12213a]"
              >

                <div className="flex items-end gap-3">

                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(event) =>
                      setInput(event.target.value)
                    }
                    placeholder="Nhập câu hỏi của bạn về UET..."
                    aria-label="Nhập câu hỏi"
                    rows={1}
                    className="max-h-36 min-h-[48px] min-w-0 flex-1 resize-none bg-transparent px-3 py-3 text-sm outline-none placeholder:text-slate-400"
                    onKeyDown={(event) => {

                      if (
                        event.key === "Enter" &&
                        !event.shiftKey &&
                        !event.nativeEvent.isComposing
                      ) {
                        event.preventDefault();
                        sendMessage();
                      }

                    }}
                  />

                  <button
                    type="submit"
                    disabled={!input.trim() || loading}
                    aria-label="Gửi câu hỏi"
                    className="rounded-2xl bg-blue-700 p-3 text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowUp size={21} />
                  </button>

                </div>

              </form>

            </div>

          </footer>

        </main>

      </div>
    </div>
  );
}
