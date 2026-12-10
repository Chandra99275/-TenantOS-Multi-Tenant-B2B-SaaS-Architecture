class ApiResponse {
  constructor(
    statusCode,
    data,
    message = "Success"
  ) {
    this.statusCode = statusCode;
    this.success = statusCode < 400;
    this.message = message;
    this.data = data;
  }

  static success(
    data = null,
    message = "Request completed successfully",
    statusCode = 200
  ) {
    return new ApiResponse(statusCode, data, message);
  }

  static created(
    data = null,
    message = "Resource created successfully"
  ) {
    return new ApiResponse(201, data, message);
  }

  static noContent() {
    return new ApiResponse(204, null, "No content");
  }
}

export default ApiResponse;