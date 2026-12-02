import styled from "styled-components";
import { Typography } from "src/components/Typography";
import { PRODUCTO } from "src/features/landing/lib/contenido";

const Fila = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const Isotipo = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: linear-gradient(
    135deg,
    ${({ theme }) => theme.colors.lightBlue[500]},
    ${({ theme }) => theme.colors.blue[600]}
  );
  color: ${({ theme }) => theme.colors.neutral[0]};
  font-weight: 700;
  font-size: 15px;
  letter-spacing: -0.5px;
`;

const Marca = () => (
  <Fila>
    <Isotipo aria-hidden="true">dC</Isotipo>
    <Typography variant="medium" fontWeight="bold">
      {PRODUCTO}
    </Typography>
  </Fila>
);

export default Marca;
