"use client";
import { useEffect, useState, useRef } from "react";

export default function ChatBot() {
  const [messages, setMessages] = useState<{ from: string; text: string; type?: string }[]>([
    { from: "bot", text: "¡Hola! Soy SaborBot 🤖 ¿En qué puedo ayudarte hoy?" },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<{ id: number; title: string; chat: any[] }[]>([]);
  const [currentChat, setCurrentChat] = useState<number | null>(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const prevMessagesCount = useRef(0);

  // Cargar historial
  useEffect(() => {
    const saved = localStorage.getItem("saborbot_history");
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  // Guardar historial automáticamente
  useEffect(() => {
    localStorage.setItem("saborbot_history", JSON.stringify(history));
  }, [history]);

  // Scroll solo dentro del chat
  useEffect(() => {
    if (messages.length > prevMessagesCount.current) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
    prevMessagesCount.current = messages.length;
  }, [messages.length]);

  // Enviar texto
  const sendMessage = () => {
    if (!input.trim()) return;
    const newMessages = [...messages, { from: "user", text: input }];
    setMessages(newMessages);
    setInput("");

    setTimeout(() => {
      const botResponse = {
        from: "bot",
        text: "¡Entendido! Estoy procesando tu solicitud 🍳",
      };
      setMessages((prev) => [...prev, botResponse]);
    }, 700);
  };

  // Generar imagen (simulado)
  const generateImage = () => {
    if (!input.trim()) return;
    const newMessages = [...messages, { from: "user", text: input }];
    setMessages(newMessages);
    setInput("");

    setTimeout(() => {
      const botResponse = {
        from: "bot",
        type: "image",
        text: "Imagen generada con éxito 🍽️",
      };
      setMessages((prev) => [...prev, botResponse]);
    }, 1200);
  };

  // Nuevo chat
  const startNewChat = () => {
    const newChat = {
      id: Date.now(),
      title: `Conversación ${history.length + 1}`,
      chat: [],
    };
    setHistory((prev) => [newChat, ...prev]);
    setMessages([{ from: "bot", text: "¡Nuevo chat iniciado! 😊" }]);
    setCurrentChat(newChat.id);
  };

  // Cargar chat guardado
  const loadChat = (id: number) => {
    const chat = history.find((c) => c.id === id);
    if (chat) {
      setMessages(chat.chat);
      setCurrentChat(id);
      setShowSidebar(false);
    }
  };

  // Guardar conversación actual
  useEffect(() => {
    if (!currentChat) return;
    setHistory((prev) =>
      prev.map((chat) =>
        chat.id === currentChat ? { ...chat, chat: messages } : chat
      )
    );
  }, [messages]);

  return (
    <div className="w-full flex flex-col items-center">
      {/* 🟢 MENSAJE DE BIENVENIDA (fuera del chat) */}
      <div className="w-full bg-[var(--prim-light)] border-b border-gray-300 text-[var(--prim-color)] py-4 px-[6%] md:px-[10%] text-center">
        <p className="text-sm sm:text-base md:text-[1rem] font-medium leading-relaxed max-w-3xl mx-auto">
          👋 <strong>Bienvenido a SaborBot</strong> — puedo ayudarte a generar{" "}
          <span className="font-semibold">menús semanales 🍽️</span>, mostrar{" "}
          <span className="font-semibold">recetas mexicanas 🌮</span> o responder{" "}
          <span className="font-semibold">tus preguntas de cocina 🇲🇽</span>.
        </p>
      </div>

      {/* 💬 INTERFAZ DE CHAT */}
      <div className="flex w-full h-[calc(100vh-150px)] px-[5%] md:px-[8%] lg:px-[10%] py-5 gap-6 relative overflow-hidden">
        {/* BOTÓN MENU MÓVIL */}
        <button
          onClick={() => setShowSidebar(!showSidebar)}
          className="absolute top-5 left-5 z-20 bg-[var(--prim-color)] text-white rounded-full p-3 shadow-md lg:hidden"
        >
          <i className="bi bi-list text-xl" />
        </button>

        {/* COLUMNA IZQUIERDA */}
        <aside
          className={`absolute lg:relative w-3/4 sm:w-2/5 lg:w-1/4 bg-[var(--prim-light)] rounded-2xl p-4 shadow-md flex flex-col transform transition-all duration-500 ease-in-out
          ${showSidebar ? "translate-x-0" : "-translate-x-full lg:translate-x-0"} z-10`}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-[var(--prim-color)] Unbounded">Chats</h2>
            <button
              onClick={startNewChat}
              className="bg-[var(--prim-color)] text-white px-3 py-1 rounded-lg text-sm hover:scale-105 transition-transform"
            >
              Nuevo
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2">
            {history.length === 0 && (
              <p className="text-gray-500 text-sm text-center mt-10">
                No hay conversaciones guardadas.
              </p>
            )}
            {history.map((chat) => (
              <button
                key={chat.id}
                onClick={() => loadChat(chat.id)}
                className={`w-full text-left p-3 rounded-lg text-sm transition-all duration-300 ${
                  chat.id === currentChat
                    ? "bg-[var(--prim-color)] text-white scale-[1.02]"
                    : "bg-white hover:bg-[var(--prim-light)] text-gray-700"
                }`}
              >
                {chat.title}
              </button>
            ))}
          </div>
        </aside>

        {/* PANEL PRINCIPAL */}
        <main className="flex-1 bg-[var(--white-color)] border border-gray-200 rounded-2xl shadow-md flex flex-col overflow-hidden">
          {/* CHAT */}
          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.from === "user" ? "justify-end" : "justify-start"
                } animate-chatFade`}
              >
                <div
                  className={`max-w-[75%] px-4 py-2 rounded-2xl shadow-sm text-sm transition-all duration-300 ${
                    msg.from === "user"
                      ? "bg-[var(--prim-color)] text-white rounded-br-none"
                      : "bg-[var(--prim-light)] text-gray-800 rounded-bl-none"
                  }`}
                >
                  {msg.type === "image" ? (
                    <div className="flex flex-col items-center">
                      <div className="w-[280px] h-[180px] bg-neutral-200 rounded-lg animate-pulse mb-2"></div>
                      <p className="text-xs italic">{msg.text}</p>
                    </div>
                  ) : (
                    msg.text
                  )}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* INPUT */}
          <div className="border-t p-4 flex items-center gap-3 bg-white">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Escribe un mensaje o descripción..."
              className="flex-1 border rounded-xl px-4 py-2 focus:outline-none focus:border-[var(--prim-color)] transition-all duration-300"
            />

            <button
              onClick={generateImage}
              className="bg-[var(--prim-light)] text-[var(--prim-color)] px-4 py-2 rounded-xl hover:scale-105 transition-transform border border-[var(--prim-color)]"
            >
              <i className="bi bi-image" />
            </button>

            <button
              onClick={sendMessage}
              className="bg-[var(--prim-color)] text-white px-4 py-2 rounded-xl hover:scale-105 transition-transform"
            >
              <i className="bi bi-send" />
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
