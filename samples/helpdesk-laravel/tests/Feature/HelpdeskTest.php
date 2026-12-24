<?php

namespace Tests\Feature;

use App\Enums\TicketState;
use App\Models\{Ticket, User};
use App\Notifications\{TicketAnswered, TicketsLate};
use App\Services\Desk;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class HelpdeskTest extends TestCase
{
    use RefreshDatabase;

    private User $asha;
    private User $babul;
    private User $staff;
    private Ticket $ticket;

    protected function setUp(): void
    {
        parent::setUp();
        Notification::fake();
        [$this->asha, $this->babul, $this->staff] = User::factory(3)->create()->all();
        $this->staff->forceFill(['is_staff' => true])->save();
        $this->ticket = app(Desk::class)->open($this->asha, 'Late', 'Where is my parcel?');
    }

    public function test_without_login_there_is_nothing(): void
    {
        $this->get('/tickets')->assertRedirect('/login');
    }

    public function test_a_stranger_sees_and_changes_nothing(): void
    {
        $this->actingAs($this->babul);
        $this->get('/tickets')->assertOk()->assertDontSee('Late');
        $this->get("/tickets/{$this->ticket->id}")->assertNotFound();
        $this->post("/tickets/{$this->ticket->id}/answer", ['text' => 'Hi'])->assertNotFound();
        $this->post("/tickets/{$this->ticket->id}/close")->assertNotFound();
        $this->assertCount(1, $this->ticket->messages);
    }

    public function test_question_answer_question(): void
    {
        $this->actingAs($this->staff)->post("/tickets/{$this->ticket->id}/answer", ['text' => 'Tomorrow!']);
        $this->assertSame(TicketState::Waiting, $this->ticket->refresh()->state);
        Notification::assertSentTo($this->asha, TicketAnswered::class);

        $this->actingAs($this->asha)->post("/tickets/{$this->ticket->id}/answer", ['text' => 'It is not here']);
        $this->assertSame(TicketState::Open, $this->ticket->refresh()->state);
        Notification::assertCount(1);
    }

    public function test_the_customer_never_sees_a_team_note(): void
    {
        $this->actingAs($this->staff)->post("/tickets/{$this->ticket->id}/answer", ['text' => 'Difficult customer', 'internal' => 1]);
        $this->actingAs($this->asha)->get("/tickets/{$this->ticket->id}")->assertDontSee('Difficult customer');
        Notification::assertNothingSent();
        $this->assertSame(TicketState::Open, $this->ticket->refresh()->state);
    }

    public function test_a_customer_cannot_write_team_notes(): void
    {
        $this->actingAs($this->asha)->post("/tickets/{$this->ticket->id}/answer", ['text' => 'x', 'internal' => 1]);
        $this->assertFalse($this->ticket->messages()->latest('id')->first()->internal);
    }

    public function test_after_24_hours_the_team_gets_one_mail(): void
    {
        $this->travel(23)->hours();
        $this->artisan('tickets:escalate')->expectsOutput('0 tickets are now urgent');
        $this->travel(2)->hours();
        $this->artisan('tickets:escalate')->expectsOutput('1 tickets are now urgent');
        $this->artisan('tickets:escalate')->expectsOutput('0 tickets are now urgent');
        Notification::assertSentToTimes($this->staff, TicketsLate::class, 1);
    }

    public function test_html_in_a_message_stays_text(): void
    {
        app(Desk::class)->answer($this->ticket, $this->asha, '<script>alert(1)</script>');
        $this->actingAs($this->staff)->get("/tickets/{$this->ticket->id}")->assertDontSee('<script>alert(1)</script>', false);
    }
}
