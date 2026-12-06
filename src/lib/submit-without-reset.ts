"use client";

import { startTransition, type FormEvent } from "react";

/**
 * React 19 vacía el formulario después de ejecutar su `action`, aunque el
 * servidor responda con errores de validación: el cliente perdería lo que
 * escribió. Enviando desde onSubmit (con JS) se conserva lo escrito; el
 * atributo `action` del <form> queda para cuando JS aún no cargó.
 */
export function submitWithoutReset(action: (formData: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const formData = new FormData(event.currentTarget, submitter);
    startTransition(() => action(formData));
  };
}
