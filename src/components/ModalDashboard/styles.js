import styled, { keyframes } from "styled-components";

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
`;
export const FiltroWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 24px;
  border-bottom: 1px solid #1f1f23;
  background: #09090b;

  input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    color: #fafafa;
    font-size: 13px;
    font-family: "Inter", sans-serif;

    &::placeholder {
      color: #3f3f46;
    }
  }

  button {
    background: transparent;
    border: none;
    color: #71717a;
    cursor: pointer;
    font-size: 14px;
    line-height: 1;
    padding: 2px;
    &:hover {
      color: #fafafa;
    }
  }
`;
export const ModalContainer = styled.div`
  background: #09090b;
  border: 1px solid #27272a;
  border-radius: 12px;
  width: 98vw;
  max-width: 1400px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  animation: ${fadeIn} 0.3s ease-out;
  overflow: hidden;
`;

export const Header = styled.div`
  padding: 20px 24px;
  border-bottom: 1px solid #1f1f23;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h2 {
    color: #fafafa;
    font-size: 20px;
    font-weight: 600;
    margin: 0;
  }

  p {
    color: #71717a;
    font-size: 13px;
    margin-top: 4px;
  }

  button {
    background: transparent;
    border: none;
    color: #71717a;
    font-size: 28px;
    cursor: pointer;
    transition: color 0.2s;
    &:hover {
      color: #ef4444;
    }
  }
`;

export const Body = styled.div`
  padding: 0;
  overflow-y: auto;
  flex: 1;

  &::-webkit-scrollbar {
    width: 8px;
  }
  &::-webkit-scrollbar-thumb {
    background: #27272a;
    border-radius: 4px;
  }
`;
export const DescricaoContainer = styled.div`
  max-height: 80px;
  overflow-y: auto;
  font-size: 12px;
  line-height: 1.5;
  padding-right: 8px;
  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: #3f3f46;
    border-radius: 10px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: #3b82f6;
  }
`;
export const TabelaCustom = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-family: "Inter", sans-serif;
  min-width: 1100px;

  thead {
    position: sticky;
    top: 0;
    background: #18181b;
    z-index: 10;
  }

  th {
    padding: 14px 20px;
    text-align: left;
    color: #a1a1aa;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid #27272a;
  }

  td {
    padding: 14px 20px;
    color: #e4e4e7;
    font-size: 14px;
    border-bottom: 1px solid #16161a;
  }

  tr:hover {
    background: rgba(255, 255, 255, 0.02);
  }

  .os-number {
    color: #3b82f6;
    font-weight: 700;
  }

  .status-pill {
    padding: 4px 8px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 600;
    background: #27272a;
  }
`;

export const Footer = styled.div`
  padding: 16px 24px;
  border-top: 1px solid #1f1f23;
  display: flex;
  justify-content: flex-end;
  background: #09090b;
`;

export const BotaoFechar = styled.button`
  background: #27272a;
  color: #fafafa;
  border: 1px solid #3f3f46;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #3f3f46;
    border-color: #52525b;
  }
`;
