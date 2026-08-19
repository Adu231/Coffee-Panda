import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiService {
  // Use http://10.0.2.2:5000/api for Android Emulator, or http://localhost:5000/api for Web/iOS Simulator
  static const String baseUrl = 'http://10.0.2.2:5000/api';
  static const String fallbackUrl = 'http://localhost:5000/api';

  static String? authToken;

  static Map<String, String> get headers {
    final map = {'Content-Type': 'application/json'};
    if (authToken != null && authToken!.isNotEmpty) {
      map['Authorization'] = 'Bearer $authToken';
    }
    return map;
  }

  static Future<Map<String, dynamic>> post(String endpoint, Map<String, dynamic> body) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl$endpoint'),
        headers: headers,
        body: jsonEncode(body),
      ).timeout(const Duration(seconds: 4));

      return jsonDecode(response.body);
    } catch (_) {
      // Fallback url check
      try {
        final response = await http.post(
          Uri.parse('$fallbackUrl$endpoint'),
          headers: headers,
          body: jsonEncode(body),
        );
        return jsonDecode(response.body);
      } catch (e) {
        return {'success': false, 'message': 'Network connection failed: $e'};
      }
    }
  }

  static Future<Map<String, dynamic>> get(String endpoint) async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl$endpoint'),
        headers: headers,
      ).timeout(const Duration(seconds: 4));

      return jsonDecode(response.body);
    } catch (_) {
      try {
        final response = await http.get(
          Uri.parse('$fallbackUrl$endpoint'),
          headers: headers,
        );
        return jsonDecode(response.body);
      } catch (e) {
        return {'success': false, 'message': 'Network connection failed: $e'};
      }
    }
  }

  static Future<Map<String, dynamic>> put(String endpoint, Map<String, dynamic> body) async {
    try {
      final response = await http.put(
        Uri.parse('$baseUrl$endpoint'),
        headers: headers,
        body: jsonEncode(body),
      );
      return jsonDecode(response.body);
    } catch (e) {
      return {'success': false, 'message': 'Network connection failed: $e'};
    }
  }

  static Future<Map<String, dynamic>> patch(String endpoint, Map<String, dynamic> body) async {
    try {
      final response = await http.patch(
        Uri.parse('$baseUrl$endpoint'),
        headers: headers,
        body: jsonEncode(body),
      );
      return jsonDecode(response.body);
    } catch (e) {
      return {'success': false, 'message': 'Network connection failed: $e'};
    }
  }

  static Future<Map<String, dynamic>> delete(String endpoint) async {
    try {
      final response = await http.delete(
        Uri.parse('$baseUrl$endpoint'),
        headers: headers,
      );
      return jsonDecode(response.body);
    } catch (e) {
      return {'success': false, 'message': 'Network connection failed: $e'};
    }
  }
}
