import 'package:flutter/material.dart';
import '../../models/order_model.dart';
import '../../services/api_service.dart';

class OrderTrackingScreen extends StatefulWidget {
  final OrderModel order;

  const OrderTrackingScreen({super.key, required this.order});

  @override
  State<OrderTrackingScreen> createState() => _OrderTrackingScreenState();
}

class _OrderTrackingScreenState extends State<OrderTrackingScreen> {
  late OrderModel _currentOrder;
  bool _isRefreshing = false;

  @override
  void initState() {
    super.initState();
    _currentOrder = widget.order;
  }

  Future<void> _refreshStatus() async {
    setState(() => _isRefreshing = true);
    final res = await ApiService.get('/orders/${_currentOrder.id}');
    if (mounted) {
      setState(() {
        if (res['success'] == true && res['order'] != null) {
          _currentOrder = OrderModel.fromJson(res['order']);
        }
        _isRefreshing = false;
      });
    }
  }

  int _getStatusStep(String status) {
    switch (status) {
      case 'Pending':
        return 0;
      case 'Accepted':
        return 1;
      case 'Preparing':
        return 2;
      case 'Ready':
        return 3;
      case 'Completed':
        return 4;
      default:
        return 0;
    }
  }

  Widget _buildStep(String title, String subtitle, int stepIndex, int currentStep, IconData icon) {
    final isDone = currentStep >= stepIndex;
    final isCurrent = currentStep == stepIndex;

    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Column(
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: isDone ? const Color(0xFF4A2E2B) : Colors.grey.shade300,
                shape: BoxShape.circle,
              ),
              child: Icon(icon, color: isDone ? Colors.white : Colors.grey, size: 20),
            ),
            if (stepIndex < 4)
              Container(
                width: 2,
                height: 40,
                color: currentStep > stepIndex ? const Color(0xFF4A2E2B) : Colors.grey.shade300,
              ),
          ],
        ),
        const SizedBox(width: 16),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: TextStyle(
                  fontWeight: FontWeight.bold,
                  fontSize: 16,
                  color: isDone ? const Color(0xFF4A2E2B) : Colors.grey,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                subtitle,
                style: TextStyle(fontSize: 12, color: isCurrent ? const Color(0xFFD97706) : Colors.grey),
              ),
              const SizedBox(height: 16),
            ],
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final currentStep = _getStatusStep(_currentOrder.orderStatus);

    return Scaffold(
      appBar: AppBar(
        title: Text('Order Status: ${_currentOrder.orderNumber}'),
        actions: [
          IconButton(
            icon: _isRefreshing
                ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                : const Icon(Icons.refresh),
            onPressed: _refreshStatus,
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header card
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF4A2E2B),
                borderRadius: BorderRadius.circular(16),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('DELIVERY TO', style: TextStyle(color: Colors.white70, fontSize: 11, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 4),
                  Text(
                    _currentOrder.deliveryAddress,
                    style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 15),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'GPS Pin: (${_currentOrder.latitude.toStringAsFixed(4)}, ${_currentOrder.longitude.toStringAsFixed(4)})',
                    style: const TextStyle(color: Color(0xFFD97706), fontSize: 12),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            if (_currentOrder.orderStatus == 'Rejected') ...[
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.red.shade50,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.red),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Row(
                      children: [
                        Icon(Icons.cancel, color: Colors.red),
                        SizedBox(width: 8),
                        Text('Order Rejected', style: TextStyle(color: Colors.red, fontWeight: FontWeight.bold, fontSize: 16)),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text('Reason: ${_currentOrder.rejectionReason.isNotEmpty ? _currentOrder.rejectionReason : "Cafe is currently unable to fulfill order."}'),
                  ],
                ),
              ),
            ] else ...[
              const Text('Live Progress', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Color(0xFF4A2E2B))),
              const SizedBox(height: 16),
              _buildStep('Order Received', 'Your order was sent to cafe kitchen', 0, currentStep, Icons.receipt_long),
              _buildStep('Order Accepted', 'Kitchen staff accepted your order', 1, currentStep, Icons.thumb_up_alt_outlined),
              _buildStep('Preparing Food', 'Barista & chefs are preparing your items', 2, currentStep, Icons.soup_kitchen_outlined),
              _buildStep('Order Ready', 'Food is packed and ready for pickup/delivery', 3, currentStep, Icons.takeout_dining),
              _buildStep('Completed', 'Order delivered & payment collected (COD)', 4, currentStep, Icons.check_circle_outline),
            ],
          ],
        ),
      ),
    );
  }
}
