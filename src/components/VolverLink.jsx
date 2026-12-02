import PropTypes from "prop-types";
import styled from "styled-components";
import { GoBackSVG } from "src/assets/SVGLibrarie";

const Boton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: flex-start;
  padding: 8px 4px;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.blue[500]};
  font-family: inherit;
  font-size: 14px;
  font-weight: 400;
  cursor: pointer;

  &:hover {
    color: ${({ theme }) => theme.colors.blue[700]};
  }
`;

const VolverLink = ({ onClick, children = "Volver" }) => (
  <Boton type="button" onClick={onClick}>
    <GoBackSVG width="14" height="14" />
    {children}
  </Boton>
);

VolverLink.propTypes = {
  onClick: PropTypes.func.isRequired,
  children: PropTypes.node,
};

export default VolverLink;
