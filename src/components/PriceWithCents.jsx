import PropTypes from "prop-types";
import styled from "styled-components";

const Centavos = styled.span`
  vertical-align: super;
  line-height: 0;
  margin-left: 1px;
  font-size: 0.5em;
`;

const Entero = styled.span`
  display: inline-block;
  white-space: nowrap;
`;

/**
 * Importe con los centavos en superíndice y más chicos, como dcp-frontend
 * (`src/components/PriceWithCents.jsx`).
 */
const PriceWithCents = ({ price, cents }) => (
  <Entero>
    {price}
    {cents !== undefined && cents !== null && <Centavos>{cents}</Centavos>}
  </Entero>
);

PriceWithCents.propTypes = {
  price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  cents: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

export default PriceWithCents;
