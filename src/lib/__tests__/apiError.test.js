import { describe, it, expect } from "vitest";
import {
  isMissingPspIdentityError,
  getApiErrorMessage,
  isOnboardingScopeError,
  isContrasenaPendienteError,
  isLinkDeContrasenaMuertoError,
  PERMISSION_MESSAGES,
  GENERIC_ERROR_MESSAGE,
} from "../apiError";

const httpError = (status, data) => ({ response: { status, data } });

describe("getApiErrorMessage", () => {
  it("uses the Nest string message", () => {
    expect(
      getApiErrorMessage(httpError(400, { message: "alias en uso" }))
    ).toBe("alias en uso");
  });

  it("joins a Nest message array", () => {
    expect(
      getApiErrorMessage(httpError(400, { message: ["a inválido", "b vacío"] }))
    ).toBe("a inválido. b vacío");
  });

  it("uses the ms-psp error envelope", () => {
    expect(
      getApiErrorMessage(httpError(409, { error: { code: 409, message: "x" } }))
    ).toBe("x");
  });

  it("returns the generic message on 5xx", () => {
    expect(getApiErrorMessage(httpError(502, { message: "bad gw" }))).toBe(
      GENERIC_ERROR_MESSAGE
    );
  });

  it("returns the generic message on network errors", () => {
    expect(getApiErrorMessage(new Error("Network Error"))).toBe(
      GENERIC_ERROR_MESSAGE
    );
  });
});

describe("isOnboardingScopeError", () => {
  it("detects the onboarding 403", () => {
    expect(
      isOnboardingScopeError(
        httpError(403, { message: "la sesión todavía está en onboarding" })
      )
    ).toBe(true);
  });

  it("detects the onboarding 403 in the perimeter error format", () => {
    expect(
      isOnboardingScopeError(
        httpError(403, {
          error: { code: 403, message: "la sesión todavía está en onboarding" },
        })
      )
    ).toBe(true);
  });

  it("ignores other 403s", () => {
    expect(isOnboardingScopeError(httpError(403, { message: "otro" }))).toBe(
      false
    );
  });
});

describe("isMissingPspIdentityError", () => {
  it("detects the login 401 for a mail without PSP identity", () => {
    expect(
      isMissingPspIdentityError(
        httpError(401, { message: "no existe una cuenta PSP para ese mail" })
      )
    ).toBe(true);
  });

  it("detects the login 401 in the perimeter error format", () => {
    expect(
      isMissingPspIdentityError(
        httpError(401, {
          error: {
            code: 401,
            message: "no existe una cuenta PSP para ese mail",
          },
        })
      )
    ).toBe(true);
  });

  it("ignores wrong credentials", () => {
    expect(
      isMissingPspIdentityError(
        httpError(401, { message: "mail o contraseña incorrectos" })
      )
    ).toBe(false);
  });
});

describe("errores de la contraseña por mail", () => {
  const con = (status, data) => ({ response: { status, data } });

  it("reconoce el 403 de contraseña pendiente por el motivo del envelope", () => {
    const error = con(403, {
      error: { message: "falta la contraseña", motivo: "CONTRASENA_PENDIENTE" },
    });

    expect(isContrasenaPendienteError(error)).toBe(true);
    expect(getApiErrorMessage(error)).toBe(
      PERMISSION_MESSAGES.CONTRASENA_PENDIENTE
    );
  });

  it("un 403 sin ese motivo no es contraseña pendiente", () => {
    expect(
      isContrasenaPendienteError(
        con(403, { error: { message: "nope", motivo: "USUARIO_SIN_PERMISO" } })
      )
    ).toBe(false);
    expect(isContrasenaPendienteError(con(401, {}))).toBe(false);
  });

  it("un motivo suelto, sin envelope, no se toma: así lo manda el gateway", () => {
    expect(
      isContrasenaPendienteError(con(403, { motivo: "CONTRASENA_PENDIENTE" }))
    ).toBe(false);
  });

  it("410 y 409 son link muerto; 400 no", () => {
    expect(isLinkDeContrasenaMuertoError(con(410, {}))).toBe(true);
    expect(isLinkDeContrasenaMuertoError(con(409, {}))).toBe(true);
    expect(isLinkDeContrasenaMuertoError(con(400, {}))).toBe(false);
  });
});
