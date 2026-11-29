// src/services/api.ts
import axios from 'axios';
import { redirectIfEmailNotVerified } from './emailNotVerified';

//src/services/api.ts (USO AXIOS PARA REQUISIÇÕES HTTP)

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para injetar o token JWT em todas as requisições
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratar respostas e erros globais (ex: 401 Unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const requestUrl = String(error.config?.url ?? '');
      const isAuthEndpoint =
        requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');
      if (typeof window !== 'undefined' && !isAuthEndpoint) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (window.location.pathname !== '/') {
          // O interceptor do axios roda fora da árvore React (não há useRouter aqui). O reload completo
          // é intencional: com a sessão expirada, todo o estado em memória da aplicação precisa ser descartado.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = '/';
        }
      }
    }
    
    // 403 de e-mail não verificado (US22): leva à verificação, sem apagar o token
    redirectIfEmailNotVerified(error.response?.status, error.response?.data);

// 429 (Too Many Requests): IP bloqueado por excesso de requisições.
    if (error.response?.status === 429) {
      error.response.data = {
        ...(typeof error.response.data === 'object' ? error.response.data : {}),
        message: 'Muitas tentativas em pouco tempo. Seu acesso foi temporariamente bloqueado. Aguarde alguns minutos e tente novamente.',
      };
    }

    return Promise.reject(error);
  }
);
