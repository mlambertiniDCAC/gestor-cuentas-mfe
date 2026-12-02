import PropTypes from "prop-types";
import styled from "styled-components";
import { BAJADA_MARCA } from "src/features/landing/lib/contenido";

const Bloque = styled.div`
  display: inline-flex;
  flex-direction: column;
  align-items: ${({ $centrada }) => ($centrada ? "center" : "flex-start")};
  line-height: 1.1;
`;

const Logotipo = styled.span`
  font-size: ${({ $chica }) => ($chica ? "22px" : "28px")};
  font-weight: 700;
  color: ${({ theme }) => theme.colors.blue[500]};
  letter-spacing: -0.2px;

  em {
    font-style: normal;
    font-weight: 300;
  }

  strong {
    font-weight: 900;
    color: ${({ theme }) => theme.colors.lightBlue[500]};
  }
`;

const Bajada = styled.span`
  margin-top: 2px;
  font-size: ${({ $chica }) => ($chica ? "11px" : "12px")};
  font-weight: 400;
  letter-spacing: 0.6px;
  color: ${({ theme }) => theme.colors.neutral[500]};
`;

const Marca = ({ chica = false, centrada = false }) => (
  <Bloque $centrada={centrada}>
    <Logotipo $chica={chica}>
      <em>de</em>Campo<strong>Créditos</strong>
    </Logotipo>
    <Bajada $chica={chica}>{BAJADA_MARCA}</Bajada>
  </Bloque>
);

Marca.propTypes = {
  chica: PropTypes.bool,
  centrada: PropTypes.bool,
};

export default Marca;
