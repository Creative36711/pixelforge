export class SessionResponseDto {
  nonce!: string;
  expiresAt!: Date;
  hmacSecret!: string;
}