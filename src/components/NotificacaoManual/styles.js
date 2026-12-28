import styled from "styled-components";

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2100; /* acima do ModalExecutor (2000) */
  backdrop-filter: blur(4px);
  padding: 20px;
`;

export const Container = styled.div`
  background: #09090b;
  width: 100%;
  max-width: 640px;
  max-height: 90vh;
  border-radius: 12px;
  border: 1px solid #27272a;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
`;

export const Header = styled.div`
  padding: 18px 20px;
  border-bottom: 1px solid #27272a;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;

  h2 {
    color: #fafafa;
    font-size: 1.1rem;
    font-weight: 700;
    margin: 0;
  }

  p {
    color: #a1a1aa;
    font-size: 12px;
    margin: 6px 0 0;
    line-height: 1.5;
  }

  .close-btn {
    background: none;
    border: none;
    color: #a1a1aa;
    font-size: 26px;
    cursor: pointer;
    line-height: 1;
    &:hover {
      color: #fff;
    }
  }
`;

export const Body = styled.div`
  padding: 16px 20px;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: #27272a;
    border-radius: 10px;
  }
`;

export const Bloco = styled.div`
  background: #18181b;
  border: 1px solid #27272a;
  border-radius: 10px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  h3 {
    color: #fafafa;
    font-size: 13px;
    font-weight: 700;
    margin: 0;
  }
`;

export const Preview = styled.pre`
  background: #09090b;
  border: 1px solid #27272a;
  border-radius: 8px;
  padding: 12px;
  margin: 0;
  color: #d4d4d8;
  font-family: inherit;
  font-size: 12px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 220px;
  overflow-y: auto;
`;

export const TextoEditavel = styled.textarea`
  background: #09090b;
  border: 1px solid #27272a;
  border-radius: 8px;
  padding: 12px;
  color: #d4d4d8;
  font-family: inherit;
  font-size: 12px;
  line-height: 1.5;
  min-height: 260px;
  resize: vertical;
  outline: none;
  &:focus {
    border-color: #3b82f6;
  }
`;

export const Acoes = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const CORES = {
  grupo: { fg: "#93c5fd", bg: "rgba(59, 130, 246, 0.1)", bd: "rgba(59, 130, 246, 0.3)" },
  whatsapp: { fg: "#25d366", bg: "rgba(37, 211, 102, 0.1)", bd: "rgba(37, 211, 102, 0.3)" },
  neutro: { fg: "#d4d4d8", bg: "#27272a", bd: "#3f3f46" },
};

export const BotaoAcao = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
  color: ${({ $tipo = "neutro" }) => CORES[$tipo].fg};
  background: ${({ $tipo = "neutro" }) => CORES[$tipo].bg};
  border: 1px solid ${({ $tipo = "neutro" }) => CORES[$tipo].bd};
  opacity: ${({ $feito }) => ($feito ? 0.6 : 1)};

  &:hover:not(:disabled) {
    filter: brightness(1.25);
  }
  &:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
  svg {
    flex-shrink: 0;
  }
`;

export const Aviso = styled.span`
  color: #71717a;
  font-size: 11px;
`;

export const Controles = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: flex-end;

  label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    color: #a1a1aa;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
  }

  select,
  input {
    background: #18181b;
    border: 1px solid #27272a;
    border-radius: 8px;
    color: #fafafa;
    padding: 8px 10px;
    font-size: 13px;
    outline: none;
    color-scheme: dark;
  }
`;

export const Footer = styled.div`
  padding: 14px 20px;
  border-top: 1px solid #27272a;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
`;

export const BotaoFechar = styled.button`
  background: #27272a;
  border: none;
  color: #fafafa;
  padding: 10px 18px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  margin-left: auto;
  &:hover {
    background: #3f3f46;
  }
`;
