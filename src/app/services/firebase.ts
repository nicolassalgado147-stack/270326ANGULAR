import { Injectable, Query, inject } from '@angular/core';
import {
  Firestore,
  Timestamp,
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  QuerySnapshot,
  DocumentData,
  collectionData,
} from '@angular/fire/firestore';

import { ConversacionChat, MensajeChat } from '../../models/chat';
import { Observable } from 'rxjs';
import { reportUnhandledError } from 'rxjs/internal/util/reportUnhandledError';

@Injectable({
  providedIn: 'root',
})
export class FirebaseService {
  private firestore = inject(Firestore);
  //funcion para guardar elmensaje.


  async guardarMensaje(mensaje: MensajeChat): Promise<void> {
    console.log(mensaje);

    try {
      console.log('imprime', mensaje);

      //revisar si viene sin usuarioId
      if (!mensaje.usuarioId) {
        //devulvo que el mensaje debe tener un usuario id
        throw new Error('usuario id es requerido');
      } else if (!mensaje.contenido) {
        throw new Error('el contenido es requerido');
      } else if (!mensaje.tipo) {
        throw new Error('El tipo es requerido');
      }

      const coleccionMensajes = collection(this.firestore, 'mensajes');
      //prepara el mensaje respecto a las fechas
      const mensajeGuardar = {
        usuarioId: mensaje.usuarioId,
        contenido: mensaje.contenido,
        tipo: mensaje.tipo,
        estado: mensaje.estado,
        // fecha tipo timestap
        fechaEnvio: Timestamp.fromDate(mensaje.fechaEnvio),
      };
      //añadir un documento a la coleccion, generar en coleccion
      const docRef = await addDoc(coleccionMensajes, mensajeGuardar);
      console.log("men", mensajeGuardar);

    } catch (error: any) {
      console.error('✖️ error al guardar mensaje', error);
      console.error('error details', {
        mensaje: error.mensaje,
        code: error.code,
        stack: error.stack,
      });
    }
  }
  //filtrar que los mensajes que se muestran sean los mensajes del usuario autenticado
  obtenerMensajesUsuario(usuarioId: string): Observable<MensajeChat[]> {
    // Usar la colección en minúsculas para coincidir con el guardado
    const mensajesRef = collection(this.firestore, 'mensajes');

    const consulta = query(
      mensajesRef,
      where('usuarioId', '==', usuarioId)
    );

    // Devuelve el observable directamente desde AngularFire
    return collectionData(consulta, { idField: 'id' }) as Observable<MensajeChat[]>;
  }

  //guardar la conversacion
  async guardarConversacion(conversacion: ConversacionChat): Promise<void> {
    try {
      const collectionConversaciones = collection(this.firestore, 'conversaciones');
      //preparar la conversacion para enviar y guardar en firebase
      const conversacionGuardar = {
        ...conversacion,
        fechaCreacion: Timestamp.fromDate(conversacion.fechaCreacion),
        ultimaActividad: Timestamp.fromDate(conversacion.ultimaActividad),

        //conversion de la fechaenvio del mensaje chat
        mensajes: conversacion.mensaje.map((mensaje) => ({
          ...mensaje,
          fechaEnvio: Timestamp.fromDate(mensaje.fechaEnvio),
        })),
      };

      await addDoc(collectionConversaciones, conversacionGuardar);
    } catch (error: any) {
      console.error('✖️ error al guardar conversacion', error);
      throw error;
    }
  }
}
