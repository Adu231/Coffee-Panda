import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../services/api_service.dart';
import '../../services/auth_service.dart';
import '../../models/order_model.dart';
import '../auth/login_screen.dart';

class KitchenDashboardScreen extends StatefulWidget {
  const KitchenDashboardScreen({super.key});

  @override
  State<KitchenDashboardScreen> createState() => _KitchenDashboardScreenState();
}

class _KitchenDashboardScreenState extends State<KitchenDashboardScreen> {
  List<OrderModel> _kitchenOrders = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _fetchKitchenOrders();
  }

  Future<void> _fetchKitchenOrders() async {
    setState(() => _isLoading = true);

    final res = await ApiService.get('/orders/kitchen');

    if (mounted) {
      setState(() {
        if (res['success'] == true && res['orders'] != null) {
          _kitchenOrders = (res['orders'] as List).map((o) => OrderModel.fromJson(o)).toList();
        }
        _isLoading = false;
      });
    }
  }

  Future<void> _updateStatus(String orderId, String newStatus, {String reason = ''}) async {
    final res = await ApiService.patch('/orders/$orderId/status', {
      'orderStatus': newStatus,
      'rejectionReason': reason,
    });

    if (mounted) {
      if (res['success'] == true) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Order status updated to $newStatus!')),
        );
        _fetchKitchenOrders();
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(res['message'] ?? 'Failed to update order status')),
        );
      }
    }
  }

  void _showRejectDialog(String orderId) {
    final reasonController = TextEditingController();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Reject Order'),
        content: TextField(
          controller: reasonController,
          decoration: const InputDecoration(
            hintText: 'Enter reason (e.g. Item out of stock)',
          ),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('CANCEL')),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: Colors.red, foregroundColor: Colors.white),
            onPressed: () {
              Navigator.pop(ctx);
              _updateStatus(orderId, 'Rejected', reason: reasonController.text.trim());
            },
            child: const Text('REJECT ORDER'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthService>();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Kitchen Staff Panel'),
        actions: [
          IconButton(icon: const Icon(Icons.refresh), onPressed: _fetchKitchenOrders),
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () async {
              await auth.logout();
              if (!context.mounted) return;
              Navigator.pushAndRemoveUntil(context, MaterialPageRoute(builder: (_) => const LoginScreen()), (r) => false);
            },
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _kitchenOrders.isEmpty
              ? const Center(child: Text('No active kitchen orders pending.'))
              : RefreshIndicator(
                  onRefresh: _fetchKitchenOrders,
                  child: ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: _kitchenOrders.length,
                    itemBuilder: (context, index) {
                      final order = _kitchenOrders[index];

                      return Card(
                        margin: const EdgeInsets.only(bottom: 16),
                        elevation: 3,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                        child: Padding(
                          padding: const EdgeInsets.all(16.0),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Text(
                                    order.orderNumber,
                                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 18, color: Color(0xFF4A2E2B)),
                                  ),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                    decoration: BoxDecoration(
                                      color: const Color(0xFFD97706).withOpacity(0.1),
                                      borderRadius: BorderRadius.circular(12),
                                    ),
                                    child: Text(
                                      order.orderStatus.toUpperCase(),
                                      style: const TextStyle(color: Color(0xFFD97706), fontWeight: FontWeight.bold, fontSize: 12),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 4),
                              Text('Customer: ${order.customerName} (${order.customerPhone})', style: const TextStyle(fontSize: 13, color: Colors.grey)),
                              Text('Address: ${order.deliveryAddress}', style: const TextStyle(fontSize: 13, color: Colors.grey)),
                              if (order.specialInstructions.isNotEmpty) ...[
                                const SizedBox(height: 6),
                                Container(
                                  padding: const EdgeInsets.all(8),
                                  decoration: BoxDecoration(color: Colors.amber.shade50, borderRadius: BorderRadius.circular(8)),
                                  child: Text('Note: ${order.specialInstructions}', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.brown)),
                                ),
                              ],
                              const Divider(height: 20),
                              const Text('Items to Prepare:', style: TextStyle(fontWeight: FontWeight.bold)),
                              const SizedBox(height: 6),
                              ...order.items.map((item) => Padding(
                                    padding: const EdgeInsets.only(bottom: 4),
                                    child: Row(
                                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                      children: [
                                        Text('• ${item.quantity}x  ${item.name}', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                                        Text('\$${(item.price * item.quantity).toStringAsFixed(2)}', style: const TextStyle(fontSize: 13)),
                                      ],
                                    ),
                                  )),
                              const Divider(height: 20),

                              // Workflow Status Buttons
                              if (order.orderStatus == 'Pending') ...[
                                Row(
                                  children: [
                                    Expanded(
                                      child: OutlinedButton(
                                        style: OutlinedButton.styleFrom(foregroundColor: Colors.red),
                                        onPressed: () => _showRejectDialog(order.id),
                                        child: const Text('REJECT'),
                                      ),
                                    ),
                                    const SizedBox(width: 12),
                                    Expanded(
                                      child: ElevatedButton(
                                        style: ElevatedButton.styleFrom(backgroundColor: Colors.blue, foregroundColor: Colors.white),
                                        onPressed: () => _updateStatus(order.id, 'Accepted'),
                                        child: const Text('ACCEPT'),
                                      ),
                                    ),
                                  ],
                                ),
                              ] else if (order.orderStatus == 'Accepted') ...[
                                SizedBox(
                                  width: double.infinity,
                                  child: ElevatedButton(
                                    style: ElevatedButton.styleFrom(backgroundColor: Colors.purple, foregroundColor: Colors.white),
                                    onPressed: () => _updateStatus(order.id, 'Preparing'),
                                    child: const Text('START PREPARING'),
                                  ),
                                ),
                              ] else if (order.orderStatus == 'Preparing') ...[
                                SizedBox(
                                  width: double.infinity,
                                  child: ElevatedButton(
                                    style: ElevatedButton.styleFrom(backgroundColor: Colors.teal, foregroundColor: Colors.white),
                                    onPressed: () => _updateStatus(order.id, 'Ready'),
                                    child: const Text('MARK READY FOR PICKUP/DELIVERY'),
                                  ),
                                ),
                              ] else if (order.orderStatus == 'Ready') ...[
                                SizedBox(
                                  width: double.infinity,
                                  child: ElevatedButton(
                                    style: ElevatedButton.styleFrom(backgroundColor: Colors.green, foregroundColor: Colors.white),
                                    onPressed: () => _updateStatus(order.id, 'Completed'),
                                    child: const Text('MARK COMPLETED'),
                                  ),
                                ),
                              ],
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),
    );
  }
}
