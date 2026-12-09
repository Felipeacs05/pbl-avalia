import { useState } from "react";
import { useRouter } from "next/navigation";
import { registrationService } from "../services/registrationService";

type ToastState = { message: string; type: "success" | "error" } | null;

interface ApiError {
  response?: {
    status?: number;
    data?: {
      message?: string;
    };
  };
}

const MIN_PASSWORD_LENGTH = 8;

export function useRegistration() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [toast, setToast] = useState<ToastState>(null);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const showToast = (message: string, type: "success" | "error" = "error") => {
    setToast({ message, type });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast("A imagem selecionada excede o limite de 5MB.");
        setImage(null);
        e.target.value = "";
        return;
      }
      setImage(file);
    }
  };

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setToast(null);

    console.log("📌 Tentando submeter formulário de registro...", { name, email });

    // Nome só com espaços conta como vazio; evita ir ao backend só para ser recusado
    const trimmedName = name.trim();

    if (!trimmedName || !email || !password || !confirmPassword) {
      console.warn("⚠️ Validação falhou: Campos obrigatórios vazios.");
      return showToast("Preencha todos os campos obrigatórios.");
    }

    if (password !== confirmPassword) {
      console.warn("⚠️ Validação falhou: Senhas não coincidem.");
      return showToast("As senhas não coincidem.");
    }

    // Aviso imediato; a regra que vale de verdade é a do backend
    if (password.length < MIN_PASSWORD_LENGTH) {
      return showToast(`A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`);
    }

    setLoading(true);
    try {
      await registrationService.createAccount({ name: trimmedName, email, password, image });

      console.log("✅ Cadastro efetuado com sucesso!");
      showToast("Conta criada com sucesso! Redirecionando...", "success");

      setTimeout(() => {
        router.push("/login");
      }, 2000);

    } catch (error: unknown) {
      console.error("❌ Erro capturado no useRegistration:", error);
      let message = "Falha ao realizar o cadastro. Tente novamente.";

      const err = error as ApiError;
      if (err.response?.data?.message) {
        message = err.response.data.message;
      } else if (err.response?.status === 403 || err.response?.status === 401) {
        message = "Acesso não autorizado. Verifique as credenciais.";
      }

      showToast(message);
    } finally {
      setLoading(false);
    }
  };

  return {
    name, setName, email, setEmail, password, setPassword,
    confirmPassword, setConfirmPassword, image, toast, setToast, loading,
    handleImageChange, handleSubmit
  };
}