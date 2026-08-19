import 'package:flutter/material.dart';
import '../../services/api_service.dart';

class AdminStaffManagementScreen extends StatefulWidget {
  const AdminStaffManagementScreen({super.key});

  @override
  State<AdminStaffManagementScreen> createState() => _AdminStaffManagementScreenState();
}

class _AdminStaffManagementScreenState extends State<AdminStaffManagementScreen> {
  void _showAddStaffDialog() {
    final nameCtrl = TextEditingController();
    final emailCtrl = TextEditingController();
    final phoneCtrl = TextEditingController();
    final passCtrl = TextEditingController(text: 'password123');
    String role = 'KITCHEN_STAFF';

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setDlgState) => AlertDialog(
          title: const Text('Add Staff Account'),
          content: SingleChildScrollView(
            child: Column(
              children: [
                TextField(controller: nameCtrl, decoration: const InputDecoration(labelText: 'Staff Name')),
                TextField(controller: emailCtrl, decoration: const InputDecoration(labelText: 'Email Address')),
                TextField(controller: phoneCtrl, decoration: const InputDecoration(labelText: 'Phone Number')),
                TextField(controller: passCtrl, obscureText: true, decoration: const InputDecoration(labelText: 'Password')),
                const SizedBox(height: 12),
                DropdownButtonFormField<String>(
                  value: role,
                  decoration: const InputDecoration(labelText: 'Account Role'),
                  items: const [
                    DropdownMenuItem(value: 'KITCHEN_STAFF', child: Text('Kitchen Staff')),
                    DropdownMenuItem(value: 'ADMIN', child: Text('Cafe Owner / Admin')),
                  ],
                  onChanged: (val) {
                    if (val != null) setDlgState(() => role = val);
                  },
                ),
              ],
            ),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('CANCEL')),
            ElevatedButton(
              onPressed: () async {
                final res = await ApiService.post('/auth/staff', {
                  'name': nameCtrl.text.trim(),
                  'email': emailCtrl.text.trim(),
                  'phone': phoneCtrl.text.trim(),
                  'password': passCtrl.text.trim(),
                  'role': role,
                });

                if (!mounted) return;
                Navigator.pop(ctx);
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text(res['message'] ?? 'Staff created')),
                );
              },
              child: const Text('CREATE ACCOUNT'),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Staff Accounts'),
        actions: [
          IconButton(icon: const Icon(Icons.person_add), onPressed: _showAddStaffDialog),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: const [
          Card(
            child: ListTile(
              leading: CircleAvatar(child: Icon(Icons.soup_kitchen)),
              title: Text('Chef Mario (Kitchen)', style: TextStyle(fontWeight: FontWeight.bold)),
              subtitle: Text('kitchen@coffeepanda.com • KITCHEN_STAFF'),
            ),
          ),
          Card(
            child: ListTile(
              leading: CircleAvatar(child: Icon(Icons.admin_panel_settings)),
              title: Text('Cafe Admin Owner', style: TextStyle(fontWeight: FontWeight.bold)),
              subtitle: Text('admin@coffeepanda.com • ADMIN'),
            ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        backgroundColor: const Color(0xFF4A2E2B),
        onPressed: _showAddStaffDialog,
        child: const Icon(Icons.person_add, color: Colors.white),
      ),
    );
  }
}
