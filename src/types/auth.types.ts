export interface User {
  id: string
  email: string
  [key: string]: unknown
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
}

export interface LoginResponse extends AuthTokens {
  user: User
}

export interface ValidationErrorDetail {
  loc: (string | number)[]
  msg: string
}

export interface ApiErrorUnauthorized {
  detail: 'Invalid credentials'
}

export interface ApiErrorValidation {
  detail: ValidationErrorDetail[]
}

export interface ApiErrorRateLimited {
  detail: string
  retry_after: number
}

export interface GoogleAuthorizeResponse {
  authorization_url: string
  state: string
}
