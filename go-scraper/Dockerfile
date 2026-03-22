FROM golang:1.21-alpine AS builder

WORKDIR /app

# Copy go mod files
COPY go.mod go.sum ./

# Download dependencies
RUN go mod download

# Copy source code
COPY . .

# Build the application
RUN go build -o go-scraper main.go

FROM alpine:latest

WORKDIR /app

# Copy the binary from builder
COPY --from=builder /app/go-scraper .

# Expose port
EXPOSE 8080

# Run the application
CMD ["./go-scraper"]
