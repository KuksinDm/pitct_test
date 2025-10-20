from datetime import date

from django.core.exceptions import ValidationError
from django.db import models

from .validators import TransactionValidator


class Status(models.Model):
    """Статус операции: Бизнес, Личное, Налог"""

    name = models.CharField("Название", max_length=100, unique=True)
    created_at = models.DateTimeField("Дата создания", auto_now_add=True)

    class Meta:
        verbose_name = "Статус"
        verbose_name_plural = "Статусы"
        ordering = ["name"]

    def __str__(self):
        return self.name


class TransactionDirection(models.TextChoices):
    INCOME = "IN", "Доход"
    EXPENSE = "OUT", "Расход"


class TransactionType(models.Model):
    """Тип операции: Пополнение, Списание"""

    name = models.CharField("Название", max_length=100, unique=True)
    direction = models.CharField(
        "Направление",
        max_length=3,
        choices=TransactionDirection.choices,
        default=TransactionDirection.INCOME,
    )
    created_at = models.DateTimeField("Дата создания", auto_now_add=True)

    class Meta:
        verbose_name = "Тип операции"
        verbose_name_plural = "Типы операций"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Category(models.Model):
    """Категория, привязанная к типу операции"""

    name = models.CharField("Название", max_length=100)
    transaction_type = models.ForeignKey(
        TransactionType,
        on_delete=models.PROTECT,
        related_name="categories",
        verbose_name="Тип операции",
    )
    created_at = models.DateTimeField("Дата создания", auto_now_add=True)

    class Meta:
        verbose_name = "Категория"
        verbose_name_plural = "Категории"
        ordering = ["transaction_type", "name"]
        unique_together = ["name", "transaction_type"]

    def __str__(self):
        return f"{self.transaction_type.name} - {self.name}"


class Subcategory(models.Model):
    """Подкатегория, привязанная к категории"""

    name = models.CharField("Название", max_length=100)
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="subcategories",
        verbose_name="Категория",
    )
    created_at = models.DateTimeField("Дата создания", auto_now_add=True)

    class Meta:
        verbose_name = "Подкатегория"
        verbose_name_plural = "Подкатегории"
        ordering = ["category", "name"]
        unique_together = ["name", "category"]

    def __str__(self):
        return f"{self.category.name} - {self.name}"


class Transaction(models.Model):
    """Запись о движении денежных средств"""

    date = models.DateField("Дата", default=date.today)
    status = models.ForeignKey(
        Status,
        on_delete=models.PROTECT,
        related_name="transactions",
        verbose_name="Статус",
    )
    transaction_type = models.ForeignKey(
        TransactionType,
        on_delete=models.PROTECT,
        related_name="transactions",
        verbose_name="Тип операции",
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="transactions",
        verbose_name="Категория",
    )
    subcategory = models.ForeignKey(
        Subcategory,
        on_delete=models.PROTECT,
        related_name="transactions",
        verbose_name="Подкатегория",
    )
    amount = models.DecimalField(
        "Сумма (₽)",
        max_digits=12,
        decimal_places=2,
    )

    comment = models.TextField("Комментарий", blank=True, null=True)
    created_at = models.DateTimeField("Создано", auto_now_add=True)
    updated_at = models.DateTimeField("Обновлено", auto_now=True)

    class Meta:
        verbose_name = "Транзакция"
        verbose_name_plural = "Транзакции"
        ordering = ["-date", "-created_at"]
        indexes = [
            models.Index(fields=["-date"]),
        ]

    def clean(self):
        super().clean()

        if self.amount is not None and self.amount < 0:
            raise ValidationError({
                "amount": "Сумма должна быть неотрицательной, "
                "знак задаётся направлением типа"
            })

        error_category = TransactionValidator.validate_category_match(
            self.category, self.transaction_type
        )
        if error_category:
            raise ValidationError({"category": error_category})

        error_subcategory = TransactionValidator.validate_subcategory_match(
            self.subcategory, self.category
        )
        if error_subcategory:
            raise ValidationError({"subcategory": error_subcategory})

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)

    @property
    def signed_amount(self):
        return (
            self.amount
            if self.transaction_type.direction == TransactionDirection.INCOME
            else -self.amount
        )

    def __str__(self):
        return f"{self.date} - {self.transaction_type.name} - {self.amount}₽"
