import styled from "styled-components";
import { desde, hasta } from "src/assets/breakpoints";
import {
  WIZARD_STEP_CARD_MAX_WIDTH,
  WIZARD_STEP_CARD_MAX_WIDTH_DESKTOP,
} from "src/components/WizardStepCard/WizardStepCard";

/**
 * Pantalla de un formulario suelto (ingreso, registro, pasos del alta), con la
 * forma que dcp-frontend le da al login: la página en neutral[100] y la card
 * blanca centrada, sin borde ni sombra (`features/auth/layout/LoginLayout.jsx`
 * y `features/auth/pages/Login.jsx`).
 */
export const Wrapper = styled.div`
  display: flex;
  min-height: 100vh;
  width: 100%;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background-color: ${({ theme }) => theme.colors.neutral[100]};

  ${hasta("mobile")} {
    align-items: flex-start;
    padding: 16px;
  }
`;

export const Card = styled.form`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  max-width: 400px;
  padding: 40px;
  border-radius: 12px;
  background-color: ${({ theme }) => theme.colors.neutral[0]};

  ${hasta("mobile")} {
    padding: 28px 20px;
  }
`;

/** Los campos de un formulario, con el gap 20 que usa dcp en su Form. */
export const Campos = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

export const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 8px;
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

/**
 * La columna de los pasos del alta: el Timeline arriba y la card debajo, con el
 * ancho de la card. Es el `Content` del layout del alta de dcp
 * (`features/activateAccountCvu/components/ActivateAccountCvuLayout`).
 */
export const Columna = styled.div`
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 24px;
  width: 100%;
  max-width: ${WIZARD_STEP_CARD_MAX_WIDTH}px;
  margin: 0 auto;

  ${desde("desktop")} {
    max-width: ${WIZARD_STEP_CARD_MAX_WIDTH_DESKTOP}px;
  }
`;

/**
 * El alta no se centra verticalmente: si la altura de la card cambiara la
 * posición del Timeline, los pasos se moverían a cada paso.
 */
export const WrapperArriba = styled(Wrapper)`
  align-items: flex-start;
  padding-top: 56px;
  padding-bottom: 56px;

  ${hasta("mobile")} {
    padding-top: 16px;
    padding-bottom: 24px;
  }
`;
