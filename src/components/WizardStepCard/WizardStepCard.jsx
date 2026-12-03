import PropTypes from "prop-types";
import styled, { useTheme } from "styled-components";
import { desde } from "src/assets/breakpoints";
import { Typography } from "src/components/Typography";
import { Button } from "src/components/Button";

/**
 * Card de un paso de wizard, portada de dcp-frontend
 * (`src/components/WizardStepCard/WizardStepCard.jsx`), que es la que usan en
 * su propio alta de cuenta CVU: cabecera, cuerpo y pie separados por filetes.
 */
export const WIZARD_STEP_CARD_MAX_WIDTH = 685;
export const WIZARD_STEP_CARD_MAX_WIDTH_DESKTOP = 820;

const Card = styled.form`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: ${WIZARD_STEP_CARD_MAX_WIDTH}px;
  overflow: hidden;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.neutral[0]};

  ${desde("desktop")} {
    max-width: ${WIZARD_STEP_CARD_MAX_WIDTH_DESKTOP}px;
  }
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 24px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.neutral[150]};

  ${desde("desktop")} {
    padding: 28px 32px;
  }
`;

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ $gap }) => $gap}px;
  padding: 24px;

  ${desde("desktop")} {
    padding: 28px 32px;
  }
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 16px 24px;
  border-top: 1px solid ${({ theme }) => theme.colors.neutral[150]};

  ${desde("desktop")} {
    padding: 20px 32px;
  }
`;

const WizardStepCardHeader = ({ title, subtitle, aside }) => {
  const theme = useTheme();

  return (
    <Header>
      {aside}
      <Typography
        variant="h5"
        fontWeight="bold"
        color={theme.colors.neutral[700]}
      >
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="regular" color={theme.colors.neutral[500]}>
          {subtitle}
        </Typography>
      )}
    </Header>
  );
};

WizardStepCardHeader.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  aside: PropTypes.node,
};

const WizardStepCardBody = ({ children, gap = 16 }) => (
  <Body $gap={gap}>{children}</Body>
);

WizardStepCardBody.propTypes = {
  children: PropTypes.node.isRequired,
  gap: PropTypes.number,
};

const WizardStepCardFooter = ({
  onPrevious,
  previousLabel = "Anterior",
  nextLabel = "Siguiente",
  isNextDisabled = false,
  isNextLoading = false,
  children,
}) => {
  if (children) return <Footer>{children}</Footer>;

  return (
    <Footer>
      {onPrevious && (
        <Button
          tone="brand"
          role="tertiary"
          type="button"
          onClick={onPrevious}
          disabled={isNextLoading}
        >
          {previousLabel}
        </Button>
      )}
      <Button
        tone="brand"
        role="primary"
        type="submit"
        disabled={isNextDisabled}
        loading={isNextLoading}
      >
        {nextLabel}
      </Button>
    </Footer>
  );
};

WizardStepCardFooter.propTypes = {
  onPrevious: PropTypes.func,
  previousLabel: PropTypes.string,
  nextLabel: PropTypes.string,
  isNextDisabled: PropTypes.bool,
  isNextLoading: PropTypes.bool,
  children: PropTypes.node,
};

const WizardStepCard = ({ children, onSubmit }) => (
  <Card onSubmit={onSubmit}>{children}</Card>
);

WizardStepCard.propTypes = {
  children: PropTypes.node.isRequired,
  onSubmit: PropTypes.func.isRequired,
};

WizardStepCard.Header = WizardStepCardHeader;
WizardStepCard.Body = WizardStepCardBody;
WizardStepCard.Footer = WizardStepCardFooter;

export default WizardStepCard;
