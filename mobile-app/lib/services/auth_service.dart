import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/user_model.dart';
import 'api_service.dart';

class AuthService extends ChangeNotifier {
  UserModel? _currentUser;
  bool _isLoading = false;

  UserModel? get currentUser => _currentUser;
  bool get isAuthenticated => _currentUser != null;
  bool get isLoading => _isLoading;
  String get userRole => _currentUser?.role ?? '';

  Future<void> initAuth() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final userJson = prefs.getString('current_user');
      final token = prefs.getString('auth_token');
      if (userJson != null && token != null) {
        _currentUser = UserModel.fromJson(jsonDecode(userJson), token: token);
        ApiService.authToken = token;
        notifyListeners();
      }
    } catch (e) {
      debugPrint('Error loading saved auth: $e');
    }
  }

  Future<bool> login(String email, String password) async {
    _isLoading = true;
    notifyListeners();

    final res = await ApiService.post('/auth/login', {'email': email, 'password': password});

    _isLoading = false;
    if (res['success'] == true) {
      final token = res['token'];
      _currentUser = UserModel.fromJson(res['user'], token: token);
      ApiService.authToken = token;

      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('auth_token', token);
      await prefs.setString('current_user', jsonEncode(_currentUser!.toJson()));

      notifyListeners();
      return true;
    } else {
      notifyListeners();
      return false;
    }
  }

  Future<bool> register(String name, String email, String phone, String password) async {
    _isLoading = true;
    notifyListeners();

    final res = await ApiService.post('/auth/register', {
      'name': name,
      'email': email,
      'phone': phone,
      'password': password,
    });

    _isLoading = false;
    if (res['success'] == true) {
      final token = res['token'];
      _currentUser = UserModel.fromJson(res['user'], token: token);
      ApiService.authToken = token;

      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('auth_token', token);
      await prefs.setString('current_user', jsonEncode(_currentUser!.toJson()));

      notifyListeners();
      return true;
    } else {
      notifyListeners();
      return false;
    }
  }

  Future<void> logout() async {
    _currentUser = null;
    ApiService.authToken = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('auth_token');
    await prefs.remove('current_user');
    notifyListeners();
  }
}
