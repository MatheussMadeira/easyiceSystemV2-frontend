import { useState, useEffect, useCallback } from "react";
import api from "../services/api";

export const useWhatsAppStatus = (intervalTime = 60000) => {
  const [isOnline, setIsOnline] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkStatus = useCallback(async () => {
    try {
      const response = await api.get("/whatsapp/status");
      setIsOnline(response.data.online);
    } catch (error) {
      console.error("Erro ao buscar status do WhatsApp", error);
      setIsOnline(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkStatus();

    const interval = setInterval(checkStatus, intervalTime);

    return () => clearInterval(interval);
  }, [checkStatus, intervalTime]);

  return { isOnline, loading, refresh: checkStatus };
};
