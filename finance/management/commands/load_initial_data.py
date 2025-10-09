import json
import os

from django.conf import settings
from django.core.management.base import BaseCommand

from finance.models import Category, Status, Subcategory, TransactionType


class Command(BaseCommand):
    help = "Load initial reference data from JSON file"

    def handle(self, *args, **options):
        data = self._load_json_data()
        if not data:
            return

        self._load_statuses(data)
        self._load_transaction_types(data)
        self._load_categories(data)

        self.stdout.write(self.style.SUCCESS("Initial data loaded successfully!"))

    def _load_json_data(self):
        json_file = os.path.join(
            settings.BASE_DIR, "finance", "data", "initial_data.json"
        )

        if not os.path.exists(json_file):
            self.stdout.write(self.style.ERROR(f"File {json_file} not found!"))
            return None

        with open(json_file, "r", encoding="utf-8") as f:
            return json.load(f)

    def _load_statuses(self, data):
        for status_data in data.get("statuses", []):
            status, created = Status.objects.get_or_create(**status_data)
            if created:
                self.stdout.write(f"Created status: {status.name}")

    def _load_transaction_types(self, data):
        for type_data in data.get("transaction_types", []):
            transaction_type, created = TransactionType.objects.get_or_create(
                **type_data
            )
            if created:
                self.stdout.write(f"Created transaction type: {transaction_type.name}")

    def _load_categories(self, data):
        for cat_data in data.get("categories", []):
            transaction_type_name = cat_data.pop("transaction_type_name")
            subcategories = cat_data.pop("subcategories", [])

            try:
                transaction_type = TransactionType.objects.get(
                    name=transaction_type_name
                )
                cat_data["transaction_type"] = transaction_type

                category, created = Category.objects.get_or_create(**cat_data)
                if created:
                    self.stdout.write(f"Created category: {category.name}")

                self._load_subcategories(subcategories, category)

            except TransactionType.DoesNotExist:
                self.stdout.write(
                    self.style.ERROR(
                        f'Transaction type "{transaction_type_name}" not found'
                    )
                )

    def _load_subcategories(self, subcategories, category):
        for subcat_name in subcategories:
            subcategory, created = Subcategory.objects.get_or_create(
                name=subcat_name, category=category
            )
            if created:
                self.stdout.write(f"Created subcategory: {subcategory.name}")
