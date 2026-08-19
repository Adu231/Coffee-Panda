import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:geolocator/geolocator.dart';
import '../../services/cart_service.dart';
import '../../services/api_service.dart';
import 'order_success_screen.dart';

class CheckoutLocationScreen extends StatefulWidget {
  const CheckoutLocationScreen({super.key});

  @override
  State<CheckoutLocationScreen> createState() => _CheckoutLocationScreenState();
}

class _CheckoutLocationScreenState extends State<CheckoutLocationScreen> {
  final _addressController = TextEditingController(text: '742 Evergreen Terrace, Foodville');
  final _notesController = TextEditingController();
  double _latitude = 37.7749;
  double _longitude = -122.4194;
  bool _isLocating = false;
  bool _isSubmitting = false;

  Future<void> _fetchGPSLocation() async {
    setState(() => _isLocating = true);
    try {
      LocationPermission permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
      }

      if (permission == LocationPermission.whileInUse || permission == LocationPermission.always) {
        Position position = await Geolocator.getCurrentPosition(
          desiredAccuracy: LocationAccuracy.high,
        );
        setState(() {
          _latitude = position.latitude;
          _longitude = position.longitude;
        });
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('GPS Location captured: (${_latitude.toStringAsFixed(4)}, ${_longitude.toStringAsFixed(4)})')),
          );
        }
      } else {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Location permission denied. Using default address pin.')),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('GPS location fetch fallback: $e')),
        );
      }
    } finally {
      if (mounted) setState(() => _isLocating = false);
    }
  }

  void _placeCODOrder() async {
    if (_addressController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter your delivery address.')),
      );
      return;
    }

    final cart = context.read<CartService>();
    if (cart.items.isEmpty) return;

    setState(() => _isSubmitting = true);

    final payload = {
      'items': cart.items.map((i) => {
        'productId': i.product.id,
        'name': i.product.name,
        'price': i.product.effectivePrice,
        'quantity': i.quantity,
      }).toList(),
      'deliveryAddress': _addressController.text.trim(),
      'latitude': _latitude,
      'longitude': _longitude,
      'specialInstructions': _notesController.text.trim(),
      'discount': cart.discountAmount,
      'promoCode': cart.appliedPromoCode ?? '',
    };

    final res = await ApiService.post('/orders', payload);

    if (!mounted) return;
    setState(() => _isSubmitting = false);

    if (res['success'] == true) {
      final orderData = res['order'];
      cart.clearCart();

      Navigator.pushAndRemoveUntil(
        context,
        MaterialPageRoute(
          builder: (_) => OrderSuccessScreen(
            orderNumber: orderData['orderNumber'] ?? 'ORD-COD',
            totalAmount: (orderData['totalAmount'] ?? cart.grandTotal).toDouble(),
          ),
        ),
        (route) => route.isFirst,
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(res['message'] ?? 'Failed to place order.')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final cart = context.watch<CartService>();

    return Scaffold(
      appBar: AppBar(title: const Text('Delivery Location & COD')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Map Location Card
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: Colors.grey.shade300),
                boxShadow: [
                  BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 8, offset: const Offset(0, 2)),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Row(
                        children: [
                          Icon(Icons.location_on, color: Color(0xFFD97706)),
                          SizedBox(width: 8),
                          Text('GPS Location Pin', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                        ],
                      ),
                      TextButton.icon(
                        onPressed: _isLocating ? null : _fetchGPSLocation,
                        icon: _isLocating
                            ? const SizedBox(width: 14, height: 14, child: CircularProgressIndicator(strokeWidth: 2))
                            : const Icon(Icons.my_location, size: 16),
                        label: const Text('Use Current GPS'),
                      ),
                    ],
                  ),
                  const Divider(),
                  Text(
                    'Coordinates: Lat ${_latitude.toStringAsFixed(4)}, Lng ${_longitude.toStringAsFixed(4)}',
                    style: const TextStyle(fontSize: 12, color: Colors.grey),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),

            // Delivery Address Inputs
            const Text('Delivery Details', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Color(0xFF4A2E2B))),
            const SizedBox(height: 12),
            TextField(
              controller: _addressController,
              maxLines: 3,
              decoration: InputDecoration(
                labelText: 'Street Address & Apartment/Suite',
                alignLabelWithHint: true,
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _notesController,
              decoration: InputDecoration(
                labelText: 'Special Delivery Instructions (Optional)',
                hintText: 'e.g. Ring doorbell, leave at front desk',
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
            const SizedBox(height: 24),

            // Payment Option (Cash on Delivery)
            const Text('Payment Method', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Color(0xFF4A2E2B))),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.amber.shade50,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0xFFD97706)),
              ),
              child: const Row(
                children: [
                  Icon(Icons.payments_outlined, color: Color(0xFFD97706), size: 28),
                  SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Cash on Delivery (COD)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
                        SizedBox(height: 2),
                        Text('Pay with cash when your food order arrives', style: TextStyle(fontSize: 12, color: Colors.black87)),
                      ],
                    ),
                  ),
                  Icon(Icons.check_circle, color: Color(0xFFD97706)),
                ],
              ),
            ),
            const SizedBox(height: 30),

            // Order Summary & Confirm Button
            SizedBox(
              width: double.infinity,
              height: 52,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF4A2E2B),
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                onPressed: _isSubmitting ? null : _placeCODOrder,
                child: _isSubmitting
                    ? const CircularProgressIndicator(color: Colors.white)
                    : Text(
                        'CONFIRM & PLACE ORDER (\$${cart.grandTotal.toStringAsFixed(2)})',
                        style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15),
                      ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
