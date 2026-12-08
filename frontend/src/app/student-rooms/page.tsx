"use client";

import React, { Suspense, useCallback, useRef, useState } from "react";
import { useRooms } from "../../hooks/useRooms";
import { BottomTabBar } from "../../components/features/navigation/BottomTabBar";
import { StudentRoomCard } from "../../components/features/rooms-student/StudentRoomCard";
import { useRouter, useSearchParams } from "next/navigation";
import { EnterRoomModal } from "../../components/features/rooms-student/EnterRoomModal";
import { Toast } from "../../components/ui/Toast";
import { EmptyIllustration } from "../../components/ui/EmptyIllustration";
import { attemptEnterRoom } from "../../mocks/roomCode.mock";
import { IS_TEST, USE_REAL_API } from "../../services/apiMode";
import { authFetch, getLoggedUserProfile } from "../../services/authFetch";

type HttpError = { response?: { status?: number; headers?: Record<string, string> } };

function StudentContent() {
  const { rooms, isLoading, refreshRooms } = useRooms('student');
  const router = useRouter();

  const currentUser = getLoggedUserProfile();
  const userName = currentUser?.name || "Marlus Rios";
  const userEmail = currentUser?.email || "marlus@uefs.br";

  const handleEnter = (roomId: number | string) => {
    router.push(`/student-rooms/${roomId}`);
  };

  const codeFromUrl = useSearchParams().get("codigo") ?? "";
  const [isModalOpen, setIsModalOpen] = useState(codeFromUrl !== "");
  const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);
  const [attemptedCode, setAttemptedCode] = useState("");
  const [blockMessage, setBlockMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const isJoiningRef = useRef(false);
  const clearToast = useCallback(() => setToastMessage(null), []);

  const handleConfirmCode = async (code: string) => {
    if (isJoiningRef.current) return;
    isJoiningRef.current = true;
    setBlockMessage(null);
    setToastMessage(null);
    try {
      if (IS_TEST || !USE_REAL_API) {
        if (await attemptEnterRoom(code)) {
          setIsModalOpen(false);
          router.push("/student-rooms/1");
        } else {
          setAttemptedCode(code);
          setIsModalOpen(false);
          setIsErrorModalOpen(true);
        }
      } else {
        const response = await authFetch("/api/v1/rooms/join", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ accessCode: code.trim().toUpperCase() }),
        });

        if (response.ok) {
          const joinedRoom = await response.json();
          await refreshRooms();
          setIsModalOpen(false);
          router.push(`/student-rooms/${joinedRoom.id}`);
        } else {
          const errorData = await response.json().catch(() => ({}));
          if (response.status === 429) {
            setBlockMessage(
              "Você fez muitas tentativas com códigos inválidos, então seu acesso foi bloqueado temporariamente por segurança. Tente novamente em cerca de 15 min."
            );
          } else if (response.status === 400 && errorData.message?.includes("Tutor não pode")) {
            setToastMessage("Tutor não pode ingressar como aluno na própria sala.");
            return;
          }
          setAttemptedCode(code);
          setIsModalOpen(false);
          setIsErrorModalOpen(true);
        }
      }
    } catch (error) {
      const response = (error as HttpError).response;
      if (response?.status === 429) {
        const minutes = Math.ceil(Number(response.headers?.["retry-after"]) / 60);
        setBlockMessage(
          "Você fez muitas tentativas com códigos inválidos, então seu acesso foi bloqueado temporariamente por segurança. " +
            (minutes > 0
              ? `Tente novamente em cerca de ${minutes} min.`
              : "Aguarde alguns minutos e tente novamente.")
        );
        setIsModalOpen(false);
        setIsErrorModalOpen(true);
      } else {
        console.error("Erro ao entrar na sala:", error);
      }
    } finally {
      isJoiningRef.current = false;
    }
  };

  return (
    <main className="w-full min-h-screen bg-bg text-on-surface font-sans relative flex flex-col lg:pl-[264px]">
      <div className="flex-1 px-5 sm:px-8 pt-10 pb-36 lg:px-10 lg:py-8 overflow-y-auto w-full max-w-6xl lg:max-w-[1200px] mx-auto">
        <h1 className="text-2xl sm:text-3xl lg:text-[32px] lg:leading-[48px] font-bold text-center lg:text-left text-on-surface mb-2 tracking-tight lg:pr-52">
          Avalia - Suas Salas
        </h1>
        <p className="text-sm lg:text-[15px] text-on-surface-variant text-center lg:text-left mb-8 lg:mb-7 lg:pr-52">
          Entre com o código que o seu tutor passou.
        </p>

        {isLoading ? (
          <p className="mt-10 text-center text-sm text-on-surface-variant animate-pulse">
            Carregando salas...
          </p>
        ) : rooms.length === 0 ? (
          <section className="mt-6 flex flex-col items-center text-center gap-3 rounded-3xl border border-outline bg-surface px-6 py-10">
            <EmptyIllustration variant="rooms" />
            <h2 className="text-lg font-bold text-on-surface">Você ainda não entrou em nenhuma sala</h2>
            <p className="text-sm text-on-surface-variant max-w-md leading-relaxed">
              Peça o código da sala ao seu tutor e toque em “Entrar em sala”.
            </p>
          </section>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-5 lg:gap-6">
            {rooms.map((room, index) => (
              <StudentRoomCard
                key={room.id}
                room={room}
                index={index}
                onEnter={() => handleEnter(room.id)}
              />
            ))}
          </div>
        )}
      </div>

      <BottomTabBar activeTab="student" onCreateRoom={() => setIsModalOpen(true)} />

      {isModalOpen && (
        <EnterRoomModal
          name={userName}
          email={userEmail}
          initialCode={codeFromUrl}
          onClose={() => setIsModalOpen(false)}
          onEnter={handleConfirmCode}
        />
      )}

      {isErrorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-xs bg-surface rounded-3xl p-6 text-center shadow-2xl border border-outline flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-danger-container text-on-danger-container flex items-center justify-center mb-3">
              <svg
                className="w-6 h-6 stroke-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                />
              </svg>
            </div>

            <h3 className="text-base font-bold text-on-surface mb-1">
              {blockMessage ? "Muitas tentativas" : "Código errado"}
            </h3>
            <p className="text-xs text-on-surface-variant mb-5 leading-relaxed">
              {blockMessage ?? (
                <>
                  O código{" "}
                  <span className="font-semibold text-on-surface">
                    “{attemptedCode}”
                  </span>{" "}
                  não corresponde a nenhuma sala ativa. Verifique com seu
                  professor e tente novamente.
                </>
              )}
            </p>

            <div className="flex gap-2 w-full">
              <button
                type="button"
                onClick={() => setIsErrorModalOpen(false)}
                className="flex-1 min-h-11 py-2 text-xs font-semibold text-on-surface bg-surface-high border border-outline-strong hover:bg-primary-container rounded-2xl transition-colors cursor-pointer"
              >
                {blockMessage ? "Entendi" : "Fechar"}
              </button>
              {!blockMessage && (
                <button
                  type="button"
                  onClick={() => {
                    setIsErrorModalOpen(false);
                    setIsModalOpen(true);
                  }}
                  className="flex-1 min-h-11 py-2 text-xs font-semibold text-on-primary bg-primary hover:brightness-110 rounded-2xl transition-all cursor-pointer"
                >
                  Tentar de novo
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <Toast message={toastMessage} type="error" onClose={clearToast} />
      )}
    </main>
  );
}

export default function StudentPage() {
  return (
    <Suspense>
      <StudentContent />
    </Suspense>
  );
}
