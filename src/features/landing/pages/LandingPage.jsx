import PropTypes from "prop-types";
import styled from "styled-components";
import { hasta } from "src/assets/breakpoints";
import { Typography } from "src/components/Typography";
import { Button } from "src/components/Button";
import Marca from "src/components/Marca";
import {
  Grilla,
  GrillaPasos,
  Tarjeta,
  TarjetaInterna,
} from "../components/Tarjeta";
import { BENEFICIOS, CIERRE, HERO, PASOS, PRODUCTO } from "../lib/contenido";

const Pagina = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.neutral[0]};
`;

const Ancho = styled.div`
  max-width: 1040px;
  margin: 0 auto;
  padding: 0 24px;

  ${hasta("mobile")} {
    padding: 0 16px;
  }
`;

const Barra = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 16px;
  padding: 20px 0;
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
  gap: 20px;
  padding: 56px 0 64px;
  text-align: center;

  ${hasta("tablet")} {
    padding: 40px 0 48px;
  }
  border-radius: ${({ theme }) => theme.radii.card};
  background: linear-gradient(
    160deg,
    ${({ theme }) => theme.colors.blue[50]} 0%,
    ${({ theme }) => theme.colors.neutral[0]} 70%
  );
`;

const HeroTexto = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 660px;
  padding: 0 24px;

  ${hasta("tablet")} {
    .h3 {
      font-size: 2rem;
    }
  }

  ${hasta("mobile")} {
    padding: 0 4px;

    .h3 {
      font-size: 1.75rem;
    }

    .large {
      font-size: 1.0625rem;
    }
  }
`;

const Etiqueta = styled.span`
  align-self: center;
  padding: 6px 14px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.lightBlue[50]};
  color: ${({ theme }) => theme.colors.lightBlue[700]};
  font-size: 13px;
  font-weight: 600;
`;

const Seccion = styled.section`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 56px 0;

  ${hasta("tablet")} {
    padding: 40px 0;
  }
`;

const Encabezado = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 620px;
`;

const Paso = styled.div`
  display: flex;
  gap: 14px;
  align-items: flex-start;
`;

const Numero = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.blue[500]};
  color: ${({ theme }) => theme.colors.neutral[0]};
  font-weight: 700;
  font-size: 14px;
`;

const PasoTexto = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Cierre = styled.section`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 56px;
  padding: 32px;

  ${hasta("mobile")} {
    padding: 24px 20px;
  }
  border-radius: ${({ theme }) => theme.radii.card};
  background: ${({ theme }) => theme.colors.blue[500]};
`;

const CierreTexto = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Pie = styled.footer`
  padding: 24px 0 40px;
  border-top: 1px solid ${({ theme }) => theme.colors.neutral[100]};
`;

const LandingPage = ({ onIngresar, onRegistrarme }) => (
  <Pagina>
    <Ancho>
      <Barra>
        <Marca />
        <Acciones>
          <Button
            tone="neutral"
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
            Crear mi cuenta
          </Button>
        </Acciones>
      </Barra>

      <Hero>
        <HeroTexto>
          <Etiqueta>Cuenta CVU para productores</Etiqueta>
          <Typography variant="h3" textAlign="center">
            {HERO.titulo}
          </Typography>
          <Typography variant="large" textAlign="center">
            {HERO.bajada}
          </Typography>
        </HeroTexto>
        <Acciones>
          <Button
            tone="brand"
            role="primary"
            type="button"
            onClick={onRegistrarme}
          >
            Crear mi cuenta
          </Button>
          <Button
            tone="neutral"
            role="secondary"
            type="button"
            onClick={onIngresar}
          >
            Ya tengo cuenta
          </Button>
        </Acciones>
      </Hero>

      <Seccion>
        <Encabezado>
          <Typography variant="h5" fontWeight="bold">
            Qué te damos
          </Typography>
          <Typography variant="regular">
            Una cuenta de verdad para la plata de tus créditos, con todo lo que
            necesitás para moverla.
          </Typography>
        </Encabezado>
        <Grilla>
          {BENEFICIOS.map(({ id, titulo, detalle }) => (
            <Tarjeta key={id}>
              <TarjetaInterna>
                <Typography variant="medium" fontWeight="bold">
                  {titulo}
                </Typography>
                <Typography variant="small">{detalle}</Typography>
              </TarjetaInterna>
            </Tarjeta>
          ))}
        </Grilla>
      </Seccion>

      <Seccion>
        <Encabezado>
          <Typography variant="h5" fontWeight="bold">
            Cómo es el camino
          </Typography>
          <Typography variant="regular">
            Cuatro pasos, todos acá adentro. Lo que cargás queda guardado: podés
            frenar y seguir después.
          </Typography>
        </Encabezado>
        <GrillaPasos>
          {PASOS.map(({ id, numero, titulo, detalle }) => (
            <Paso key={id}>
              <Numero aria-hidden="true">{numero}</Numero>
              <PasoTexto>
                <Typography variant="medium" fontWeight="bold">
                  {titulo}
                </Typography>
                <Typography variant="small">{detalle}</Typography>
              </PasoTexto>
            </Paso>
          ))}
        </GrillaPasos>
      </Seccion>

      <Cierre>
        <CierreTexto>
          <Typography variant="large" fontWeight="bold" color="#FFFFFF">
            {CIERRE.titulo}
          </Typography>
          <Typography variant="regular" color="#EAF2F6">
            {CIERRE.detalle}
          </Typography>
        </CierreTexto>
        <Button
          tone="neutral"
          role="primary"
          type="button"
          onClick={onIngresar}
        >
          Ingresar
        </Button>
      </Cierre>

      <Pie>
        <Typography variant="small">
          {PRODUCTO} — la cuenta CVU para administrar los créditos que tomás con
          Pedro Genta.
        </Typography>
      </Pie>
    </Ancho>
  </Pagina>
);

LandingPage.propTypes = {
  onIngresar: PropTypes.func.isRequired,
  onRegistrarme: PropTypes.func.isRequired,
};

export default LandingPage;
