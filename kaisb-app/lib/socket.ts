import { io } from 'socket.io-client'

const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL ?? '', {
  autoConnect: false,
})

export function emitJoinSession(
  sessionId: string,
  role: 'consultant' | 'backoffice',
): void {
  socket.emit('join_session', { session_id: sessionId, role })
}

export default socket
