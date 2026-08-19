import 'package:flutter/foundation.dart';
import '../models/product_model.dart';
import 'api_service.dart';

class CartItem {
  final ProductModel product;
  int quantity;

  CartItem({required this.product, this.quantity = 1});

  double get totalPrice => product.effectivePrice * quantity;
}

class CartService extends ChangeNotifier {
  final List<CartItem> _items = [];
  String? _appliedPromoCode;
  double _discountAmount = 0.0;
  double _deliveryFee = 2.50;

  List<CartItem> get items => List.unmodifiable(_items);
  int get itemCount => _items.fold(0, (sum, item) => sum + item.quantity);
  String? get appliedPromoCode => _appliedPromoCode;
  double get discountAmount => _discountAmount;
  double get deliveryFee => _deliveryFee;

  double get subtotal => _items.fold(0.0, (sum, item) => sum + item.totalPrice);
  double get grandTotal => Math.max(0.0, subtotal + deliveryFee - _discountAmount);

  void addToCart(ProductModel product, {int quantity = 1}) {
    final index = _items.indexWhere((item) => item.product.id == product.id);
    if (index >= 0) {
      _items[index].quantity += quantity;
    } else {
      _items.add(CartItem(product: product, quantity: quantity));
    }
    notifyListeners();
  }

  void updateQuantity(String productId, int delta) {
    final index = _items.indexWhere((item) => item.product.id == productId);
    if (index >= 0) {
      _items[index].quantity += delta;
      if (_items[index].quantity <= 0) {
        _items.removeAt(index);
      }
      notifyListeners();
    }
  }

  void removeItem(String productId) {
    _items.removeWhere((item) => item.product.id == productId);
    notifyListeners();
  }

  Future<Map<String, dynamic>> applyPromoCode(String code) async {
    if (code.isEmpty) return {'success': false, 'message': 'Promo code cannot be empty.'};

    final res = await ApiService.post('/offers/validate', {
      'code': code,
      'subtotal': subtotal,
    });

    if (res['success'] == true && res['offer'] != null) {
      _appliedPromoCode = res['offer']['code'];
      _discountAmount = (res['offer']['calculatedDiscount'] ?? 0).toDouble();
      notifyListeners();
    }
    return res;
  }

  void removePromoCode() {
    _appliedPromoCode = null;
    _discountAmount = 0.0;
    notifyListeners();
  }

  void clearCart() {
    _items.clear();
    _appliedPromoCode = null;
    _discountAmount = 0.0;
    notifyListeners();
  }
}

class Math {
  static double max(double a, double b) => a > b ? a : b;
}
