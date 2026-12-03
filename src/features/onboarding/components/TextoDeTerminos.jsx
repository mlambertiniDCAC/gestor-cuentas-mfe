import styled from "styled-components";
import { InfoMessage } from "src/components/common/InfoMessage";
import { AVISO_DE_TERMINOS, TEXTO_DE_TERMINOS } from "../lib/terminos";

const Bloque = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Texto = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 260px;
  overflow-y: auto;
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.colors.neutral[150]};
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.neutral[50]};
  color: ${({ theme }) => theme.colors.neutral[600]};
  font-size: 14px;
  font-weight: 300;
  line-height: 1.6;
`;

const Parrafo = styled.p`
  margin: 0;
`;

const TextoDeTerminos = () => (
  <Bloque>
    <InfoMessage variant="warning" message={AVISO_DE_TERMINOS} />
    <Texto tabIndex={0} role="region" aria-label="Términos y condiciones">
      {TEXTO_DE_TERMINOS.map((parrafo, indice) => (
        <Parrafo key={indice}>{parrafo}</Parrafo>
      ))}
    </Texto>
  </Bloque>
);

export default TextoDeTerminos;
