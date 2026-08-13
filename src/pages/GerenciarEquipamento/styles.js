import styled from "styled-components";

export const Container = styled.div`
  padding: 2rem;
  min-height: 100vh;
  background-color: #09090b;
  margin: 0 auto;
  color: #fafafa;
  animation: fadeIn 0.3s ease-in-out;

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

export const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;

  .titulo {
    display: flex;
    align-items: center;
    gap: 12px;

    h1 {
      font-size: 1.5rem;
      font-weight: 600;
      letter-spacing: -0.025em;
    }
  }
`;

export const BotaoAdicionar = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: #3b82f6;
  color: white;
  padding: 10px 16px;
  border-radius: 6px;
  border: none;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background-color: #2563eb;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
  }

  &:active {
    transform: translateY(0);
  }
`;

export const SearchContainer = styled.div`
  display: flex;
  align-items: center;
  background: #18181b;
  border: 1px solid #27272a;
  border-radius: 8px;
  padding: 0 12px;
  margin-bottom: 1.5rem;
  gap: 10px;
  transition: border-color 0.2s;

  &:focus-within {
    border-color: #3b82f6;
  }

  input {
    background: transparent;
    border: none;
    color: #fafafa;
    padding: 12px 0;
    width: 100%;
    outline: none;
    font-size: 14px;

    &::placeholder {
      color: #71717a;
    }
  }
`;

export const TabelaWrapper = styled.div`
  background: #18181b;
  border: 1px solid #27272a;
  border-radius: 8px;
  overflow: hidden;

  table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    font-size: 14px;

    thead {
      background: #09090b;

      th {
        padding: 16px;
        color: #71717a;
        font-weight: 600;
        text-transform: uppercase;
        font-size: 11px;
        letter-spacing: 0.05em;
        border-bottom: 1px solid #27272a;
      }
    }

    tbody {
      tr {
        border-bottom: 1px solid #27272a;
        transition: background 0.2s;

        &:last-child {
          border-bottom: none;
        }

        &:hover {
          background: rgba(39, 39, 42, 0.5);
        }

        td {
          padding: 14px 16px;
          color: #e4e4e7;

          .tag-badge {
            background: rgba(59, 130, 246, 0.1);
            color: #3b82f6;
            padding: 4px 10px;
            border-radius: 4px;
            font-family: "JetBrains Mono", monospace;
            font-weight: bold;
            border: 1px solid rgba(59, 130, 246, 0.2);
          }
        }
      }
    }
  }
`;

export const AcoesContainer = styled.div`
  display: flex;
  gap: 8px;
  justify-content: center;

  button {
    background: #27272a;
    border: 1px solid #3f3f46;
    color: #a1a1aa;
    padding: 6px;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      color: #fafafa;
      background: #3f3f46;
      border-color: #52525b;
    }

    &.delete:hover {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
      border-color: rgba(239, 68, 68, 0.2);
    }
  }
`;
