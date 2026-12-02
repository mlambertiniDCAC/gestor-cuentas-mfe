import styled from "styled-components";
import { hasta } from "src/assets/breakpoints";

export const Tarjeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px;
  border-radius: ${({ theme }) => theme.radii.card};
  background: ${({ theme }) => theme.colors.neutral[50]};
`;

export const TarjetaInterna = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 100%;
  padding: 20px;
  border-radius: ${({ theme }) => theme.radii.cardInner};
  background: ${({ theme }) => theme.colors.neutral[0]};
`;

export const Grilla = styled.div`
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));

  ${hasta("mobile")} {
    grid-template-columns: 1fr;
  }
`;

export const GrillaPasos = styled.div`
  display: grid;
  gap: 20px 16px;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));

  ${hasta("mobile")} {
    grid-template-columns: 1fr;
  }
`;
