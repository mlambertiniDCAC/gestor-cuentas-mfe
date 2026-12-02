import styled, { useTheme } from "styled-components";
import PropTypes from "prop-types";
import { Typography } from "../Typography";
import { CheckboxCheckSVG } from "src/assets/SVGLibrarie";

const CheckboxContainer = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background-color 0.2s ease;
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
  user-select: none;
  opacity: ${({ $disabled }) => ($disabled ? 0.6 : 1)};

  &:hover {
    background-color: ${({ theme, $disabled }) =>
      $disabled ? "transparent" : theme.colors.neutral[100]};
  }
`;

const StyledCheckbox = styled.span`
  display: inline-block;
  box-sizing: border-box;
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  align-self: flex-start;
  background: ${({ checked, $indeterminate, $disabled, theme }) => {
    if ($disabled) return theme.colors.neutral[200];
    return checked || $indeterminate
      ? theme.colors.lightBlue[500]
      : theme.colors.neutral[0];
  }};
  border: 1px solid
    ${({ checked, $indeterminate, $disabled, theme }) => {
      if ($disabled) return theme.colors.neutral[300];
      return checked || $indeterminate
        ? theme.colors.lightBlue[500]
        : theme.colors.neutral[500];
    }};
  border-radius: 4px;
  transition: all 150ms;
  position: relative;

  & > svg {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    opacity: ${({ checked }) => (checked ? 1 : 0)};
    transition: opacity 0.15s ease;
  }

  &::before {
    content: "";
    position: absolute;
    top: 8px;
    left: 4px;
    width: 10px;
    height: 2px;
    border-radius: 1px;
    background: white;
    opacity: ${({ checked, $indeterminate }) =>
      !checked && $indeterminate ? 1 : 0};
    transition: opacity 0.15s ease;
  }
`;

const StyledTypography = styled(Typography)`
  margin-bottom: 2px;
`;

export const Checkbox = ({
  label,
  checked,
  onChange,
  name,
  disabled = false,
  indeterminate = false,
}) => {
  const theme = useTheme();

  const handleClick = () => {
    if (disabled) return;
    onChange(name, !checked);
  };

  return (
    <CheckboxContainer
      $isChecked={checked}
      $disabled={disabled}
      aria-disabled={disabled}
      onClick={handleClick}
    >
      <StyledCheckbox
        checked={checked}
        $indeterminate={indeterminate}
        $disabled={disabled}
      >
        <CheckboxCheckSVG fill={theme.colors.neutral[0]} />
      </StyledCheckbox>
      {label && (
        <StyledTypography variant="small" color={theme.colors.neutral[500]}>
          {label}
        </StyledTypography>
      )}
    </CheckboxContainer>
  );
};

Checkbox.propTypes = {
  label: PropTypes.node,
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  name: PropTypes.string.isRequired,
  disabled: PropTypes.bool,
  indeterminate: PropTypes.bool,
};
