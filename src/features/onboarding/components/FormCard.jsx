import styled from "styled-components";
import { hasta } from "src/assets/breakpoints";

export const Wrapper = styled.div`
  display: flex;
  min-height: 80vh;
  align-items: center;
  justify-content: center;
  padding: 24px;

  ${hasta("mobile")} {
    align-items: flex-start;
    padding: 16px;
  }
`;

export const Card = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 420px;
  padding: 32px;

  ${hasta("mobile")} {
    padding: 24px 20px;
  }
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.neutral[0]};
  border: 1px solid ${({ theme }) => theme.colors.neutral[200]};

  input[type="text"],
  input[type="email"],
  input[type="password"],
  select {
    height: 40px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid ${({ theme }) => theme.colors.neutral[300]};
    background: ${({ theme }) => theme.colors.neutral[0]};
    color: ${({ theme }) => theme.colors.neutral[800]};
    width: 100%;
  }

  input[type="file"] {
    color: ${({ theme }) => theme.colors.neutral[700]};
  }
`;

export const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const CheckField = styled.label`
  display: flex;
  align-items: flex-start;
  gap: 8px;
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;

  ${hasta("mobile")} {
    flex-direction: column;
    align-items: stretch;
  }
`;

export const ERROR_COLOR = "#c0392b";
