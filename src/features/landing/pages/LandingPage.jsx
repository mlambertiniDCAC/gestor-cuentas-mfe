import PropTypes from "prop-types";
import styled from "styled-components";
import { desde, hasta } from "src/assets/breakpoints";
import { Typography } from "src/components/Typography";
import { Button } from "src/components/Button";
import Marca from "src/components/Marca";
import { CampoConCuenta } from "src/components/ilustraciones/Campo";
import {
  MovimientosSVG,
  OutlineWalletSVG,
  SendSVG,
} from "src/assets/SVGLibrarie";
import {
  BENEFICIOS,
  CIERRE,
  HERO,
  OTORGANTE,
  PASOS,
  PRODUCTO,
} from "../lib/contenido";

const Pagina = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.neutral[0]};
  font-weight: 300;
`;

const Banda = styled.div`
  width: 100%;
`;

const BandaHero = styled(Banda)`
  background: linear-gradient(
    180deg,
    ${({ theme }) => theme.colors.lightBlue[50]} 0%,
    ${({ theme }) => theme.colors.neutral[0]} 100%
  );
`;

const BandaGris = styled(Banda)`
  background: ${({ theme }) => theme.colors.neutral[50]};
`;

const BandaCierre = styled(Banda)`
  background: ${({ theme }) => theme.colors.blue[50]};
`;

const BandaPie = styled(Banda)`
  border-top: 1px solid ${({ theme }) => theme.colors.neutral[100]};
`;

const Ancho = styled.div`
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 24px;

  ${hasta("mobile")} {
    padding: 0 16px;
  }

  ${desde("desktop")} {
    max-width: 1240px;
    padding: 0 40px;
  }
`;

const Barra = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 0;

  ${hasta("mobile")} {
    justify-content: center;
    text-align: center;
  }
`;

const Acciones = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px;

  ${hasta("mobile")} {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
  }
`;

const Hero = styled.section`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
  padding: 72px 0 64px;
  text-align: center;

  ${hasta("tablet")} {
    padding: 48px 0 40px;
  }

  ${desde("desktop")} {
    gap: 32px;
    padding: 96px 0 56px;
  }
`;

const Ilustracion = styled.div`
  width: 100%;
  max-width: 820px;
  margin-top: 8px;

  svg {
    display: block;
    width: 100%;
    height: auto;
  }

  ${hasta("mobile")} {
    max-width: 420px;
    margin-top: 0;
  }
`;

const Titular = styled.h1`
  margin: 0;
  color: ${({ theme }) => theme.colors.blue[500]};
  font-style: italic;
  line-height: 1.05;

  span {
    display: block;
    font-weight: 300;
    font-size: 34px;
  }

  strong {
    display: block;
    font-weight: 900;
    font-size: 46px;
    text-transform: uppercase;
  }

  ${hasta("tablet")} {
    span {
      font-size: 26px;
    }
    strong {
      font-size: 34px;
    }
  }

  ${hasta("mobile")} {
    span {
      font-size: 22px;
    }
    strong {
      font-size: 28px;
    }
  }

  ${desde("desktop")} {
    span {
      font-size: 42px;
    }
    strong {
      font-size: 62px;
    }
  }
`;

const Bajada = styled.p`
  max-width: 580px;
  margin: 0;
  color: ${({ theme }) => theme.colors.neutral[600]};
  font-size: 17px;
  font-weight: 300;
  line-height: 1.6;

  ${desde("desktop")} {
    max-width: 660px;
    font-size: 20px;
  }
`;

const Seccion = styled.section`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 56px 0;
  text-align: center;

  ${hasta("tablet")} {
    padding: 40px 0;
  }

  ${desde("desktop")} {
    gap: 16px;
    padding: 88px 0;
  }
`;

const TituloSeccion = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.colors.blue[500]};
  font-size: 30px;
  font-style: italic;
  font-weight: 700;

  ${hasta("mobile")} {
    font-size: 24px;
  }

  ${desde("desktop")} {
    font-size: 38px;
  }
`;

const Intro = styled.p`
  max-width: 560px;
  margin: 0 0 20px;
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 15px;
  font-weight: 300;
  line-height: 1.6;

  ${desde("desktop")} {
    max-width: 640px;
    margin-bottom: 28px;
    font-size: 17px;
  }
`;

const Grilla = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: flex-start;
  gap: 40px 28px;
  width: 100%;

  ${hasta("mobile")} {
    gap: 32px;
  }

  ${desde("desktop")} {
    gap: 48px 32px;
  }
`;

const Item = styled.div`
  display: flex;
  flex: 1 1 200px;
  max-width: 280px;
  flex-direction: column;
  align-items: center;
  gap: 10px;

  ${hasta("mobile")} {
    flex-basis: 100%;
    max-width: 320px;
  }

  ${desde("desktop")} {
    flex-basis: 240px;
    max-width: 264px;
    gap: 14px;
  }
`;

const Disco = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 76px;
  height: 76px;
  flex-shrink: 0;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.lightBlue[50]};
  color: ${({ theme }) => theme.colors.blue[500]};
  font-size: 28px;
  font-weight: 900;
  font-style: italic;
`;

const TituloItem = styled.h3`
  margin: 0;
  color: ${({ theme }) => theme.colors.blue[500]};
  font-size: 18px;
  font-style: italic;
  font-weight: 700;

  ${desde("desktop")} {
    font-size: 20px;
  }
`;

const TextoItem = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 14px;
  font-weight: 300;
  line-height: 1.6;

  ${desde("desktop")} {
    font-size: 16px;
  }
`;

const Cierre = styled.section`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 56px 0;
  text-align: center;

  ${desde("desktop")} {
    padding: 80px 0;
  }
`;

const Pie = styled.footer`
  padding: 24px 0 40px;
  text-align: center;
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 13px;
  font-weight: 300;
`;

const ICONOS = {
  cuenta: OutlineWalletSVG,
  movimientos: MovimientosSVG,
  enviar: SendSVG,
};

const IconoBeneficio = ({ nombre }) => {
  const Svg = ICONOS[nombre];
  return Svg ? <Svg width="30" height="30" /> : null;
};

IconoBeneficio.propTypes = { nombre: PropTypes.string };

const LandingPage = ({ onIngresar, onRegistrarme }) => (
  <Pagina>
    <BandaHero>
      <Ancho>
        <Barra>
          <Marca chica />
          <Acciones>
            <Button
              tone="brand"
              role="secondary"
              type="button"
              onClick={onIngresar}
            >
              Ingresar
            </Button>
            <Button
              tone="brand"
              role="primary"
              type="button"
              onClick={onRegistrarme}
            >
              Registrarme
            </Button>
          </Acciones>
        </Barra>

        <Hero>
          <Titular>
            <span>{HERO.pregunta}</span>
            <strong>{HERO.remate}</strong>
          </Titular>
          <Bajada>{HERO.bajada}</Bajada>
          <Acciones>
            <Button
              tone="brand"
              role="primary"
              size="large"
              type="button"
              onClick={onRegistrarme}
            >
              Registrarme
            </Button>
            <Button
              tone="brand"
              role="secondary"
              size="large"
              type="button"
              onClick={onIngresar}
            >
              Ya tengo cuenta
            </Button>
          </Acciones>
          <Ilustracion>
            <CampoConCuenta titulo="Una cuenta CVU para la plata de tus créditos" />
          </Ilustracion>
        </Hero>
      </Ancho>
    </BandaHero>

    <Banda>
      <Ancho>
        <Seccion>
          <TituloSeccion>Qué te damos</TituloSeccion>
          <Intro>
            Una cuenta de verdad para la plata de tus créditos, con todo lo que
            necesitás para moverla.
          </Intro>
          <Grilla>
            {BENEFICIOS.map(({ id, titulo, detalle, icono }) => (
              <Item key={id}>
                <Disco aria-hidden="true">
                  <IconoBeneficio nombre={icono} />
                </Disco>
                <TituloItem>{titulo}</TituloItem>
                <TextoItem>{detalle}</TextoItem>
              </Item>
            ))}
          </Grilla>
        </Seccion>
      </Ancho>
    </Banda>

    <BandaGris>
      <Ancho>
        <Seccion>
          <TituloSeccion>Cómo es el camino</TituloSeccion>
          <Intro>
            Cuatro pasos, todos acá adentro. Lo que cargás queda guardado: podés
            frenar y seguir después.
          </Intro>
          <Grilla>
            {PASOS.map(({ id, numero, titulo, detalle }) => (
              <Item key={id}>
                <Disco aria-hidden="true">{numero}</Disco>
                <TituloItem>{titulo}</TituloItem>
                <TextoItem>{detalle}</TextoItem>
              </Item>
            ))}
          </Grilla>
        </Seccion>
      </Ancho>
    </BandaGris>

    <BandaCierre>
      <Ancho>
        <Cierre>
          <TituloSeccion>{CIERRE.titulo}</TituloSeccion>
          <Intro>{CIERRE.detalle}</Intro>
          <Acciones>
            <Button
              tone="brand"
              role="primary"
              size="large"
              type="button"
              onClick={onIngresar}
            >
              Ingresar
            </Button>
          </Acciones>
        </Cierre>
      </Ancho>
    </BandaCierre>

    <BandaPie>
      <Ancho>
        <Pie>
          <Typography variant="small">
            {PRODUCTO} — la cuenta CVU para administrar los créditos que tomás
            con {OTORGANTE}.
          </Typography>
        </Pie>
      </Ancho>
    </BandaPie>
  </Pagina>
);

LandingPage.propTypes = {
  onIngresar: PropTypes.func.isRequired,
  onRegistrarme: PropTypes.func.isRequired,
};

export default LandingPage;
